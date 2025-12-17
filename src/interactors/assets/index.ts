import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '@helpers';
import { Assets, Employees } from '@services';
import { user } from '@models';

interface GetAssetsPayload {
  offset?: number;
  limit?: number;
  search?: string;
  sort?: string;
  workspaceId: string;
}

interface CreateAssetPayload {
  assetName: string;
  modelName?: string;
  category?: string;
  assetType?: string;
  uniqueId: string;
  assignedFrom?: string;
  amount?: number;
  identificationName?: string;
  identificationType?: string;
  assignedTo?: string;
  maintainedBy?: string;
  assignedBy?: string;
  remark?: string;
  images?: {
    documentUrl: string;
    metaData?: object;
  }[];
  createdBy: string;
  workspaceId: string;
}

const validateUniqueFields = async (payload: CreateAssetPayload) => {
  const { uniqueId } = payload;

  if (uniqueId) {
    const exists = await Assets.findByAssetTag(uniqueId);
    if (exists) {
      throw new AppError(409, 'Asset tag must be unique', 'ASSET_TAG_EXISTS');
    }
  }
};

const validateForeignKeys = async (payload: CreateAssetPayload) => {
  const errors: string[] = [];

  // Validate assignedTo (employee)
  if (payload.assignedTo) {
    try {
      const employee = await Employees.findById(payload.assignedTo, payload.workspaceId);
      if (!employee) {
        errors.push(`assignedTo (${payload.assignedTo}) does not exist in employee_informations`);
      }
    } catch (error: any) {
      errors.push(`Error validating assignedTo: ${error.message}`);
    }
  }

  // Validate maintainedBy (employee)
  if (payload.maintainedBy) {
    try {
      const employee = await Employees.findById(payload.maintainedBy, payload.workspaceId);
      if (!employee) {
        errors.push(`maintainedBy (${payload.maintainedBy}) does not exist in employee_informations`);
      }
    } catch (error: any) {
      errors.push(`Error validating maintainedBy: ${error.message}`);
    }
  }

  // Validate assignedBy (user)
  if (payload.assignedBy) {
    try {
      const userRecord = await user.findOne({
        where: { id: payload.assignedBy },
        attributes: ['id'],
      });
      if (!userRecord) {
        errors.push(`assignedBy (${payload.assignedBy}) does not exist in auth.users`);
      }
    } catch (error: any) {
      errors.push(`Error validating assignedBy: ${error.message}`);
    }
  }

  // Validate createdBy (user)
  if (payload.createdBy) {
    try {
      const userRecord = await user.findOne({
        where: { id: payload.createdBy },
        attributes: ['id'],
      });
      if (!userRecord) {
        errors.push(`createdBy (${payload.createdBy}) does not exist in auth.users`);
      }
    } catch (error: any) {
      errors.push(`Error validating createdBy: ${error.message}`);
    }
  }

  if (errors.length > 0) {
    throw new AppError(404, errors.join('; '), 'INVALID_FOREIGN_KEYS');
  }
};

const mapAssetCreationError = (error: any): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  // Check for nested errors (common in Sequelize)
  // Dig deep to find the original error
  let actualError = error;
  let depth = 0;
  while ((actualError?.parent || actualError?.original) && depth < 5) {
    actualError = actualError.parent || actualError.original;
    depth++;
  }
  
  const errorName = actualError?.name || error?.name || '';
  const errorMessage = actualError?.message || error?.message || '';
  const constraint = actualError?.constraint || error?.parent?.constraint;
  const table = actualError?.table || error?.parent?.table;
  
  const normalizePath = (value?: string) => value?.toLowerCase() ?? '';
  const constraintPath =
    normalizePath(error?.errors?.[0]?.path) ||
    normalizePath(error?.errors?.[0]?.message) ||
    normalizePath(error?.index) ||
    normalizePath(constraint) ||
    normalizePath(table) ||
    normalizePath(errorMessage);

  // Log the full error for debugging
  console.error('Full error details:', {
    errorName,
    errorMessage,
    constraintPath,
    constraint,
    table,
    depth,
    parent: error?.parent,
    original: error?.original,
    actualError: actualError,
    sql: error?.sql,
    parameters: error?.parameters,
  });

  if (errorName === 'SequelizeUniqueConstraintError') {
    if (constraintPath.includes('asset_tag')) {
      return new AppError(409, 'Asset tag must be unique', 'ASSET_TAG_EXISTS');
    }
    return new AppError(409, 'Duplicate value detected', 'ASSET_DUPLICATE');
  }

  if (errorName === 'SequelizeForeignKeyConstraintError' || constraintPath.includes('foreign key') || constraintPath.includes('violates foreign key')) {
    // Check constraint name and table to identify which foreign key failed
    const constraintLower = normalizePath(constraint);
    const tableLower = normalizePath(table);
    
    if (constraintLower.includes('workspace') || tableLower.includes('workspace')) {
      return new AppError(404, 'Workspace not found', 'WORKSPACE_NOT_FOUND');
    }
    if (constraintLower.includes('employee') || constraintLower.includes('assigned_to') || constraintLower.includes('maintained_by') || 
        tableLower.includes('employee_information')) {
      return new AppError(404, 'Employee not found - check assignedTo or maintainedBy UUIDs', 'EMPLOYEE_NOT_FOUND');
    }
    if (constraintLower.includes('user') || constraintLower.includes('assigned_by') || constraintLower.includes('created_by') ||
        tableLower.includes('users')) {
      return new AppError(404, 'User not found - check assignedBy or createdBy UUIDs', 'USER_NOT_FOUND');
    }
    return new AppError(400, `Invalid reference: ${constraint || table || 'unknown'}`, 'ASSET_INVALID_REFERENCE');
  }

  if (errorName === 'SequelizeValidationError') {
    return new AppError(400, 'Validation error', 'ASSET_VALIDATION_ERROR');
  }

  // For transaction abort errors, try to extract more info
  if (errorName === 'SequelizeDatabaseError' && errorMessage.includes('current transaction is aborted')) {
    // Try to find the original error in the error chain
    const originalMsg = actualError?.message || errorMessage;
    return new AppError(400, `Transaction failed - an earlier step failed. Check server logs for details. Original: ${originalMsg}`, 'ASSET_TRANSACTION_ABORTED');
  }

  return new AppError(500, `Asset creation failed: ${errorMessage}`, 'ASSET_CREATION_FAILED');
};

export const createAsset = async (payload: CreateAssetPayload) => {
  await validateUniqueFields(payload);
  await validateForeignKeys(payload);
  const transaction = await sequelize.transaction();

  let step1Error: any = null;
  let step2Error: any = null;
  let step3Error: any = null;

  try {
    const assetId = uuidv4();

    // Step 1: Create Asset Basic Information
    console.log('Step 1: Creating asset basic information...');
    console.log('Step 1 payload:', JSON.stringify({
      id: assetId,
      workspaceId: payload.workspaceId,
      assetTag: payload.uniqueId,
      assetName: payload.assetName,
      createdBy: payload.createdBy,
    }, null, 2));
    
    try {
      await Assets.createAssetInformation(
        {
          id: assetId,
          workspaceId: payload.workspaceId,
          assetTag: payload.uniqueId,
          assetName: payload.assetName,
          modelName: payload.modelName,
          category: payload.category,
          assetType: payload.assetType,
          amount: payload.amount,
          identificationName: payload.identificationName,
          identificationType: payload.identificationType,
          remarks: payload.remark,
          createdBy: payload.createdBy,
          updatedBy: payload.createdBy,
        },
        transaction
      );
      console.log('Step 1: Asset basic information created successfully');
    } catch (stepError: any) {
      step1Error = stepError;
      console.error('Step 1 FAILED with error:', {
        name: stepError?.name,
        message: stepError?.message,
        parent: stepError?.parent?.message,
        original: stepError?.original?.message,
        constraint: stepError?.parent?.constraint,
        table: stepError?.parent?.table,
        fullError: stepError,
      });
      await transaction.rollback();
      throw stepError;
    }

    // Step 2: Create Asset Images
    if (payload.images && payload.images.length > 0) {
      console.log(`Step 2: Creating ${payload.images.length} asset image(s)...`);
      try {
        for (let i = 0; i < payload.images.length; i++) {
          const image = payload.images[i];
          console.log(`Step 2: Creating image ${i + 1}/${payload.images.length}`);
          await Assets.createAssetImage(
            {
              id: uuidv4(),
              assetId,
              documentUrl: image.documentUrl,
              metaData: image.metaData,
              createdBy: payload.createdBy,
              updatedBy: payload.createdBy,
            },
            transaction
          );
        }
        console.log('Step 2: Asset images created successfully');
      } catch (stepError: any) {
        step2Error = stepError;
        console.error('Step 2 FAILED with error:', {
          name: stepError?.name,
          message: stepError?.message,
          parent: stepError?.parent?.message,
          original: stepError?.original?.message,
          constraint: stepError?.parent?.constraint,
          table: stepError?.parent?.table,
          fullError: stepError,
        });
        await transaction.rollback();
        throw stepError;
      }
    }

    // Step 3: Create Asset User Information (Assignment)
    if (payload.assignedTo || payload.assignedBy || payload.maintainedBy) {
      console.log('Step 3: Creating asset user information...');
      console.log('Step 3 payload:', JSON.stringify({
        assetId,
        assignedTo: payload.assignedTo,
        assignedBy: payload.assignedBy,
        maintainedBy: payload.maintainedBy,
        assignedFrom: payload.assignedFrom,
        createdBy: payload.createdBy,
      }, null, 2));
      
      try {
        await Assets.createAssetUserInformation(
          {
            id: uuidv4(),
            assetId,
            assignedTo: payload.assignedTo,
            assignedBy: payload.assignedBy,
            maintainedBy: payload.maintainedBy,
            assignedFrom: payload.assignedFrom,
            assignedUntil: undefined, // Will be set when asset is returned
            remarks: payload.remark,
            createdBy: payload.createdBy,
            updatedBy: payload.createdBy,
          },
          transaction
        );
        console.log('Step 3: Asset user information created successfully');
      } catch (stepError: any) {
        step3Error = stepError;
        console.error('Step 3 FAILED with error:', {
          name: stepError?.name,
          message: stepError?.message,
          parent: stepError?.parent?.message,
          original: stepError?.original?.message,
          constraint: stepError?.parent?.constraint,
          table: stepError?.parent?.table,
          sql: stepError?.sql,
          parameters: stepError?.parameters,
          fullError: stepError,
        });
        await transaction.rollback();
        throw stepError;
      }
    }

    await transaction.commit();
    console.log('Transaction committed successfully');
    return {
      assetId,
      assetTag: payload.uniqueId,
      workspaceId: payload.workspaceId,
      message: 'Asset created successfully',
    };
  } catch (error: any) {
    // Only rollback if transaction is still active
    try {
      await transaction.rollback();
    } catch (rollbackError: any) {
      console.error('Error during rollback:', rollbackError);
    }
    
    console.error('Asset creation failed - Summary:', {
      step1Error: step1Error ? {
        name: step1Error?.name,
        message: step1Error?.message,
        constraint: step1Error?.parent?.constraint,
      } : null,
      step2Error: step2Error ? {
        name: step2Error?.name,
        message: step2Error?.message,
        constraint: step2Error?.parent?.constraint,
      } : null,
      step3Error: step3Error ? {
        name: step3Error?.name,
        message: step3Error?.message,
        constraint: step3Error?.parent?.constraint,
      } : null,
      finalError: {
        name: error?.name,
        message: error?.message,
        constraint: error?.parent?.constraint,
        table: error?.parent?.table,
      },
    });
    
    throw mapAssetCreationError(error);
  }
};

/**
 * Retrieves a list of assets with pagination and search capabilities.
 *
 * @param {GetAssetsPayload} options - An object containing pagination and search options.
 *   - offset: The starting number of the page (default is 0).
 *   - limit: The number of items per page (default is 10).
 *   - search: The search query to filter the assets (default is "").
 *   - sort: The sorting criteria for the assets (default is "").
 *   - workspaceId: The workspace ID to filter assets.
 *
 * @returns {Promise<{page: any[], count: number, totalCount: number}>} - A promise that resolves to an object containing the list of assets, the count of assets in the page, and the total count of assets.
 *
 * @throws {Error} Throws an error if there's an issue with constructing the query.
 */
export const getAssets = async (
  options: GetAssetsPayload
): Promise<{
  page: any[];
  count: number;
  totalCount: number;
}> => {
  try {
    const { offset = 0, limit = 10, search = '', sort, workspaceId } = options;

    const { AssetResult, totalCount } = await Assets.findAll({
      search,
      offset,
      limit,
      sort,
      workspaceId,
    });

    // Format the asset results to match frontend expectations
    const updatedAssetResult = AssetResult.map((asset: any) => ({
      id: asset.id,
      assetTag: asset.asset_tag,
      name: asset.asset_name,
      modelName: asset.model_name,
      category: asset.category,
      assetType: asset.asset_type,
      condition: asset.condition || 'Good',
      assignedTo: asset.assigned_to_employee_information?.name || null,
      department: asset.assigned_to_employee_information?.employee_work_details?.[0]?.department_master_department?.name || null,
      assignedFrom: asset.asset_user_informations?.[0]?.assigned_from || null,
      purchaseDate: asset.asset_user_informations?.[0]?.assigned_from || null,
      remarks: asset.asset_user_informations?.[0]?.remarks || asset.remarks || null,
      status: asset.is_active ? 'Active' : 'Inactive',
      amount: asset.amount,
      value: asset.amount,
      images: asset.asset_images?.map((img: any) => img.document_url) || [],
    }));

    return {
      page: updatedAssetResult,
      count: updatedAssetResult?.length,
      totalCount,
    };
  } catch (error: any) {
    console.error('Assets interactor error:', error.message, error);
    throw new Error(error.message);
  }
};

interface GetAssetByIdPayload {
  id: string;
  workspaceId: string;
}

export const getAssetById = async (
  payload: GetAssetByIdPayload
): Promise<any> => {
  try {
    const { id, workspaceId } = payload;

    const asset = await Assets.findById(id, workspaceId);

    if (!asset) {
      throw new AppError(404, 'Asset not found', 'ASSET_NOT_FOUND');
    }

    // Get current assignment (most recent active assignment)
    const currentAssignment = asset.asset_user_informations?.[0] || null;
    const assignedToEmployee = currentAssignment?.assigned_to_employee_information || null;
    const maintainedByEmployee = currentAssignment?.maintained_by_employee_information || null;
    const assignedByUser = currentAssignment?.assigned_by_user || null;

    // Get employee work details from included data or fetch separately if needed
    let employeeWorkDetails = assignedToEmployee?.employee_work_details?.[0] || null;
    if (assignedToEmployee?.id && !employeeWorkDetails) {
      // Fallback: fetch employee if work details not included
      const employee = await Employees.findById(assignedToEmployee.id, workspaceId);
      employeeWorkDetails = employee?.employee_work_details?.[0] || null;
    }

    // Format Employee Basic Details
    const employeeBasicDetails = {
      employeeId: assignedToEmployee?.id || null,
      employeeCode: assignedToEmployee?.employee_code || null,
      name: assignedToEmployee?.name || null,
      department: employeeWorkDetails?.department_master_department?.name || null,
      email: assignedToEmployee?.email || null,
      joiningDate: employeeWorkDetails?.joining_date || null,
    };

    // Format Asset Images
    const images = (asset.asset_images || []).map((img: any) => ({
      id: img.id,
      documentUrl: img.document_url,
      metaData: img.meta_data || {},
    }));

    // Format Asset Details
    const assetDetails = {
      id: asset.id,
      assetTag: asset.asset_tag,
      name: asset.asset_name,
      modelName: asset.model_name,
      category: asset.category,
      assetType: asset.asset_type,
      amount: asset.amount,
      identificationName: asset.identification_name,
      identificationType: asset.identification_type,
      assignedTo: assignedToEmployee?.name || null,
      maintainedBy: maintainedByEmployee?.name || null,
      assignedBy: assignedByUser?.email_id || null,
      assignedFrom: currentAssignment?.assigned_from || null,
      remarks: currentAssignment?.remarks || asset.remarks || null,
      status: asset.is_active ? 'Active' : 'Inactive',
    };

    // Format Allocation History (all records, sorted by created_at desc)
    // Get all allocation history records for this asset
    const allAllocations = asset.asset_user_informations || [];
    const allocationHistory = allAllocations.map((allocation: any) => {
      const assignedEmployee = allocation.assigned_to_employee_information;
      const employeeWorkDetail = assignedEmployee?.employee_work_details?.[0];
      
      // Determine status: if assigned_until is null or in the future, it's Active, else Returned
      const isActive = !allocation.assigned_until || new Date(allocation.assigned_until) >= new Date();
      const status = isActive ? 'Active' : 'Returned';

      return {
        id: allocation.id,
        employee: assignedEmployee?.name || 'Unassigned',
        department: employeeWorkDetail?.department_master_department?.name || null,
        assignedOn: allocation.assigned_from || allocation.created_at,
        returnedOn: allocation.assigned_until || null,
        status,
        condition: asset.condition || null,
        note: allocation.remarks || null,
      };
    });

    return {
      employeeBasicDetails,
      images,
      ...assetDetails,
      allocationHistory,
    };
  } catch (error: any) {
    console.error('Error in getAssetById interactor:', error.message, error);
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(500, error.message || 'Failed to fetch asset details', 'ASSET_VIEW_FAILED');
  }
};

interface UpdateAssetPayload {
  assetName?: string;
  modelName?: string;
  category?: string;
  assetType?: string;
  uniqueId?: string;
  assignedFrom?: string;
  assignedUntil?: string;
  amount?: number;
  identificationName?: string;
  identificationType?: string;
  assignedTo?: string;
  maintainedBy?: string;
  assignedBy?: string;
  remark?: string;
  condition?: string;
  images?: {
    documentUrl: string;
    metaData?: object;
  }[];
  updated_by: string;
  workspaceId: string;
  createdBy?: string;
}

export const updateAssetById = async (
  id: string,
  payload: UpdateAssetPayload
): Promise<{ assetId: string; assetTag: string; message: string }> => {
  const transaction = await sequelize.transaction();

  try {
    // Validate asset exists and belongs to workspace
    const asset = await Assets.findById(id, payload.workspaceId);
    if (!asset) {
      throw new AppError(404, 'Asset not found', 'ASSET_NOT_FOUND');
    }

    // Validate uniqueId if provided (check if it's different and not already taken)
    if (payload.uniqueId && payload.uniqueId !== asset.asset_tag) {
      const exists = await Assets.findByAssetTag(payload.uniqueId);
      if (exists && exists.id !== id) {
        throw new AppError(409, 'Asset tag must be unique', 'ASSET_TAG_EXISTS');
      }
    }

    // Validate foreign keys if provided
    if (payload.assignedTo || payload.maintainedBy || payload.assignedBy) {
      const errors: string[] = [];

      if (payload.assignedTo) {
        try {
          const employee = await Employees.findById(payload.assignedTo, payload.workspaceId);
          if (!employee) {
            errors.push(`assignedTo (${payload.assignedTo}) does not exist`);
          }
        } catch (error: any) {
          errors.push(`Error validating assignedTo: ${error.message}`);
        }
      }

      if (payload.maintainedBy) {
        try {
          const employee = await Employees.findById(payload.maintainedBy, payload.workspaceId);
          if (!employee) {
            errors.push(`maintainedBy (${payload.maintainedBy}) does not exist`);
          }
        } catch (error: any) {
          errors.push(`Error validating maintainedBy: ${error.message}`);
        }
      }

      if (payload.assignedBy) {
        try {
          const userRecord = await user.findOne({
            where: { id: payload.assignedBy },
            attributes: ['id'],
          });
          if (!userRecord) {
            errors.push(`assignedBy (${payload.assignedBy}) does not exist`);
          }
        } catch (error: any) {
          errors.push(`Error validating assignedBy: ${error.message}`);
        }
      }

      if (errors.length > 0) {
        throw new AppError(404, errors.join('; '), 'INVALID_FOREIGN_KEYS');
      }
    }

    // 1. Update asset basic information
    if (
      payload.assetName !== undefined ||
      payload.modelName !== undefined ||
      payload.category !== undefined ||
      payload.assetType !== undefined ||
      payload.uniqueId !== undefined ||
      payload.amount !== undefined ||
      payload.identificationName !== undefined ||
      payload.identificationType !== undefined ||
      payload.condition !== undefined ||
      payload.remark !== undefined
    ) {
      await Assets.updateAssetInformation(
        id,
        {
          assetName: payload.assetName,
          modelName: payload.modelName,
          category: payload.category,
          assetType: payload.assetType,
          assetTag: payload.uniqueId,
          amount: payload.amount,
          identificationName: payload.identificationName,
          identificationType: payload.identificationType,
          condition: payload.condition,
          remarks: payload.remark,
          updatedBy: payload.updated_by,
        },
        transaction
      );
    }

    // 2. Update asset images (if provided, replace all)
    if (payload.images !== undefined) {
      await Assets.updateAssetImages(
        id,
        payload.images,
        payload.createdBy || payload.updated_by,
        payload.updated_by,
        transaction
      );
    }

    // 3. Update asset user information (assignment)
    if (
      payload.assignedTo !== undefined ||
      payload.maintainedBy !== undefined ||
      payload.assignedBy !== undefined ||
      payload.assignedFrom !== undefined ||
      payload.assignedUntil !== undefined ||
      payload.remark !== undefined
    ) {
      await Assets.updateAssetUserInformation(
        id,
        {
          assignedTo: payload.assignedTo,
          maintainedBy: payload.maintainedBy,
          assignedBy: payload.assignedBy,
          assignedFrom: payload.assignedFrom,
          assignedUntil: payload.assignedUntil,
          remarks: payload.remark,
          createdBy: payload.createdBy || payload.updated_by,
          updatedBy: payload.updated_by,
        },
        transaction
      );
    }

    await transaction.commit();

    // Get updated asset tag
    const updatedAsset = await Assets.findById(id, payload.workspaceId);
    const assetTag = updatedAsset?.asset_tag || payload.uniqueId || '';

    return {
      assetId: id,
      assetTag,
      message: 'Asset updated successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    console.error('Asset update failed:', error.message, error);
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(500, error.message || 'Asset update failed', 'ASSET_UPDATE_FAILURE');
  }
};

interface DeleteAssetPayload {
  workspaceId: string;
  deleted_by: string;
}

export const deleteAssetById = async (
  id: string,
  payload: DeleteAssetPayload
): Promise<{ assetId: string; workspaceId: string; message: string }> => {
  try {
    const { workspaceId, deleted_by } = payload;

    // Validate asset exists and belongs to workspace
    const asset = await Assets.findById(id, workspaceId);

    if (!asset) {
      throw new AppError(404, 'Asset not found', 'ASSET_NOT_FOUND');
    }

    // Soft delete the asset and all related records
    await Assets.softDeleteAsset(id, deleted_by);

    return {
      assetId: id,
      workspaceId,
      message: 'Asset soft deleted successfully',
    };
  } catch (error: any) {
    console.error('Asset soft delete failed:', error.message, error);
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(500, error.message || 'Asset soft delete failed', 'ASSET_DELETE_FAILURE');
  }
};

