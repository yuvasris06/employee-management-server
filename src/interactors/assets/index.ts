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
        errors.push(
          `maintainedBy (${payload.maintainedBy}) does not exist in employee_informations`
        );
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

  // Error details are extracted above for error mapping

  if (errorName === 'SequelizeUniqueConstraintError') {
    if (constraintPath.includes('asset_tag')) {
      return new AppError(409, 'Asset tag must be unique', 'ASSET_TAG_EXISTS');
    }
    return new AppError(409, 'Duplicate value detected', 'ASSET_DUPLICATE');
  }

  if (
    errorName === 'SequelizeForeignKeyConstraintError' ||
    constraintPath.includes('foreign key') ||
    constraintPath.includes('violates foreign key')
  ) {
    // Check constraint name and table to identify which foreign key failed
    const constraintLower = normalizePath(constraint);
    const tableLower = normalizePath(table);

    if (constraintLower.includes('workspace') || tableLower.includes('workspace')) {
      return new AppError(404, 'Workspace not found', 'WORKSPACE_NOT_FOUND');
    }
    if (
      constraintLower.includes('employee') ||
      constraintLower.includes('assigned_to') ||
      constraintLower.includes('maintained_by') ||
      tableLower.includes('employee_information')
    ) {
      return new AppError(
        404,
        'Employee not found - check assignedTo or maintainedBy UUIDs',
        'EMPLOYEE_NOT_FOUND'
      );
    }
    if (
      constraintLower.includes('user') ||
      constraintLower.includes('assigned_by') ||
      constraintLower.includes('created_by') ||
      tableLower.includes('users')
    ) {
      return new AppError(
        404,
        'User not found - check assignedBy or createdBy UUIDs',
        'USER_NOT_FOUND'
      );
    }
    return new AppError(
      400,
      `Invalid reference: ${constraint || table || 'unknown'}`,
      'ASSET_INVALID_REFERENCE'
    );
  }

  if (errorName === 'SequelizeValidationError') {
    return new AppError(400, 'Validation error', 'ASSET_VALIDATION_ERROR');
  }

  // For transaction abort errors, try to extract more info
  if (
    errorName === 'SequelizeDatabaseError' &&
    errorMessage.includes('current transaction is aborted')
  ) {
    // Try to find the original error in the error chain
    const originalMsg = actualError?.message || errorMessage;
    return new AppError(
      400,
      `Transaction failed - an earlier step failed. Check server logs for details. Original: ${originalMsg}`,
      'ASSET_TRANSACTION_ABORTED'
    );
  }

  return new AppError(500, `Asset creation failed: ${errorMessage}`, 'ASSET_CREATION_FAILED');
};

export const createAsset = async (payload: CreateAssetPayload) => {
  await validateUniqueFields(payload);
  await validateForeignKeys(payload);
  const transaction = await sequelize.transaction();

  try {
    const assetId = uuidv4();

    // Step 1: Create Asset Basic Information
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

    // Step 2: Create Asset Images
    if (payload.images && payload.images.length > 0) {
      for (const image of payload.images) {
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
    }

    // Step 3: Create Asset User Information (Assignment)
    if (payload.assignedTo || payload.assignedBy || payload.maintainedBy) {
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
    }

    await transaction.commit();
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
      // Rollback failed - transaction may already be finished
      // Log error but don't throw as we're already in error handling
    }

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
    const updatedAssetResult = AssetResult.map((asset: any) => {
      // Get the current assignment (most recent one)
      const currentAssignment = asset.asset_user_informations?.[0] || null;
      const assignedEmployee = currentAssignment?.assigned_to_employee_information || null;

      // Handle employee_work_details - could be array or single object
      let employeeWorkDetails = null;
      if (assignedEmployee?.employee_work_details) {
        if (Array.isArray(assignedEmployee.employee_work_details)) {
          employeeWorkDetails = assignedEmployee.employee_work_details[0] || null;
        } else {
          employeeWorkDetails = assignedEmployee.employee_work_details;
        }
      }

      return {
        id: asset.id,
        assetTag: asset.asset_tag,
        name: asset.asset_name,
        modelName: asset.model_name,
        category: asset.category,
        assetType: asset.asset_type,
        condition: asset.condition || 'Good',
        assignedTo: assignedEmployee?.name || '',
        profilePic: assignedEmployee?.profile_pic || null, // Include profile picture for display
        department: employeeWorkDetails?.department_master_department?.name || '',
        assignedFrom: currentAssignment?.assigned_from || null,
        purchaseDate: currentAssignment?.assigned_from || null,
        remarks: currentAssignment?.remarks || asset.remarks || null,
        status: asset.is_active ? 'Active' : 'Inactive',
        amount: asset.amount,
        value: asset.amount,
        images: asset.asset_images?.map((img: any) => img.document_url) || [],
      };
    });

    return {
      page: updatedAssetResult,
      count: updatedAssetResult?.length,
      totalCount,
    };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

interface GetAssetByIdPayload {
  id: string;
  workspaceId: string;
}

export const getAssetById = async (payload: GetAssetByIdPayload): Promise<any> => {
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

    // Always fetch employee separately using Employees.findById (same as employee view page)
    // This ensures we get complete employee data including profile_pic, just like the employee view does
    let profilePic: string | null = null;
    let employeeWorkDetails = null;
    let employeeEmail: string | null = null;
    let employeeCode: string | null = null;
    let employeeName: string | null = null;

    // ALWAYS fetch employee separately if we have an employee ID
    // This ensures we get complete data including profile_pic, regardless of nested include issues
    if (assignedToEmployee?.id) {
      try {
        const employee = await Employees.findById(assignedToEmployee.id, workspaceId);

        if (employee) {
          // Get profile_pic - EXACTLY like employee view does
          // Employee view uses: profilePic: employee.profile_pic
          // But we need to ensure it's never undefined (undefined gets removed in JSON)
          profilePic = employee.profile_pic ?? null; // Use nullish coalescing to convert undefined to null

          // Get employee basic info
          employeeName = employee.name || assignedToEmployee?.name || null;
          employeeEmail = employee.email || assignedToEmployee?.email || null;
          employeeCode = employee.employee_code || assignedToEmployee?.employee_code || null;

          // Get work details
          if (employee?.employee_work_details) {
            if (Array.isArray(employee.employee_work_details)) {
              employeeWorkDetails = employee.employee_work_details[0] || null;
            } else {
              employeeWorkDetails = employee.employee_work_details;
            }
          }
        } else {
          // Fallback to included data if employee fetch fails
          profilePic = assignedToEmployee?.profile_pic ?? null;
          employeeName = assignedToEmployee?.name || null;
          employeeEmail = assignedToEmployee?.email || null;
          employeeCode = assignedToEmployee?.employee_code || null;

          if (assignedToEmployee?.employee_work_details) {
            if (Array.isArray(assignedToEmployee.employee_work_details)) {
              employeeWorkDetails = assignedToEmployee.employee_work_details[0] || null;
            } else {
              employeeWorkDetails = assignedToEmployee.employee_work_details;
            }
          }
        }
      } catch (error: any) {
        // Fallback to included data if fetch fails
        profilePic = assignedToEmployee?.profile_pic ?? null;
        employeeName = assignedToEmployee?.name || null;
        employeeEmail = assignedToEmployee?.email || null;
        employeeCode = assignedToEmployee?.employee_code || null;

        if (assignedToEmployee?.employee_work_details) {
          if (Array.isArray(assignedToEmployee.employee_work_details)) {
            employeeWorkDetails = assignedToEmployee.employee_work_details[0] || null;
          } else {
            employeeWorkDetails = assignedToEmployee.employee_work_details;
          }
        }
      }
    } else {
      // No assigned employee ID - try to get data from nested include as fallback
      profilePic = assignedToEmployee?.profile_pic ?? null;
      employeeName = assignedToEmployee?.name || null;
      employeeEmail = assignedToEmployee?.email || null;
      employeeCode = assignedToEmployee?.employee_code || null;

      // Get work details from nested include if available
      if (assignedToEmployee?.employee_work_details) {
        if (Array.isArray(assignedToEmployee.employee_work_details)) {
          employeeWorkDetails = assignedToEmployee.employee_work_details[0] || null;
        } else {
          employeeWorkDetails = assignedToEmployee.employee_work_details;
        }
      }
    }

    // Format Employee Basic Details - EXACTLY like employee view does (line 505-524 in employees/index.ts)
    // Employee view structure: profilePic: employee.profile_pic (direct assignment)
    // CRITICAL: Ensure profilePic is ALWAYS included, even if null or undefined
    // Convert undefined to null (undefined gets removed during JSON serialization, null does not)
    let finalProfilePic: string | null = null;
    if (profilePic !== undefined && profilePic !== null) {
      finalProfilePic = String(profilePic); // Convert to string if it exists
    } else {
      finalProfilePic = null; // Explicitly set to null (not undefined)
    }

    // Create object with profilePic explicitly included
    const employeeBasicDetails: {
      employeeId: string | null;
      employeeCode: string | null;
      name: string | null;
      department: string;
      email: string | null;
      joiningDate: string;
      profilePic: string | null; // Explicitly typed to ensure it's always included
    } = {
      employeeId: assignedToEmployee?.id || null,
      employeeCode: employeeCode || null,
      name: employeeName || null,
      department: employeeWorkDetails?.department_master_department?.name || '',
      email: employeeEmail || null,
      joiningDate: employeeWorkDetails?.joining_date || '',
      profilePic: finalProfilePic, // Always string or null, never undefined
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
      // Return both ID and name for dropdowns (ID for value, name for display)
      assignedTo: assignedToEmployee?.id || null,
      assignedToName: assignedToEmployee?.name || null, // Name for display without API call
      maintainedBy: maintainedByEmployee?.id || null,
      maintainedByName: maintainedByEmployee?.name || null, // Name for display without API call
      assignedBy: assignedByUser?.id || null,
      assignedByName:
        assignedByUser?.user_employee_informations?.[0]?.name || assignedByUser?.email_id || null, // Name for display without API call
      assignedFrom: currentAssignment?.assigned_from || null,
      remarks: currentAssignment?.remarks || asset.remarks || null,
      status: asset.is_active ? 'Active' : 'Inactive',
    };

    // Format Allocation History (all records, sorted by created_at desc)
    // Get all allocation history records for this asset
    const allAllocations = asset.asset_user_informations || [];

    // Deduplicate allocations - check by ID first, then by data combination
    // This handles cases where duplicates might have same ID or same data
    const uniqueAllocations: any[] = [];
    const seenIds = new Set<string>();
    const seenDataKeys = new Set<string>();

    allAllocations.forEach((allocation: any) => {
      // Create a data key from key fields to catch duplicates based on content
      const employeeId =
        allocation.assigned_to || allocation.assigned_to_employee_information?.id || 'null';
      const dataKey = `${employeeId}-${allocation.assigned_from || 'null'}-${allocation.assigned_until || 'null'}-${allocation.created_at || 'null'}-${allocation.remarks || 'null'}`;

      // Check if we've seen this allocation by ID or by data combination
      const id = allocation.id;
      const isDuplicateById = id && seenIds.has(id);
      const isDuplicateByData = seenDataKeys.has(dataKey);

      if (!isDuplicateById && !isDuplicateByData) {
        uniqueAllocations.push(allocation);
        if (id) seenIds.add(id);
        seenDataKeys.add(dataKey);
      }
    });

    // Sort by created_at descending (most recent first)
    uniqueAllocations.sort((a: any, b: any) => {
      const dateA = new Date(a.created_at || 0).getTime();
      const dateB = new Date(b.created_at || 0).getTime();
      return dateB - dateA;
    });

    const allocationHistory = uniqueAllocations.map((allocation: any) => {
      const assignedEmployee = allocation.assigned_to_employee_information;

      // Handle employee_work_details - could be array or single object
      let employeeWorkDetail = null;
      if (assignedEmployee?.employee_work_details) {
        if (Array.isArray(assignedEmployee.employee_work_details)) {
          employeeWorkDetail = assignedEmployee.employee_work_details[0] || null;
        } else {
          employeeWorkDetail = assignedEmployee.employee_work_details;
        }
      }

      // Determine status: if assigned_until is null or in the future, it's Active, else Returned
      const isActive =
        !allocation.assigned_until || new Date(allocation.assigned_until) >= new Date();
      const status = isActive ? 'Active' : 'Returned';

      return {
        id: allocation.id,
        employee: assignedEmployee?.name || 'Unassigned',
        department: employeeWorkDetail?.department_master_department?.name || '',
        assignedOn: allocation.assigned_from || allocation.created_at,
        returnedOn: allocation.assigned_until || null,
        status,
        condition: asset.condition || null,
        note: allocation.remarks || null,
      };
    });

    // Return object - exactly like employee view structure
    // CRITICAL: Create return object with profilePic EXPLICITLY listed first to ensure it's never lost
    const returnData = {
      employeeBasicDetails: {
        profilePic: employeeBasicDetails.profilePic, // Put profilePic FIRST to ensure it's included
        employeeId: employeeBasicDetails.employeeId,
        employeeCode: employeeBasicDetails.employeeCode,
        name: employeeBasicDetails.name,
        department: employeeBasicDetails.department,
        email: employeeBasicDetails.email,
        joiningDate: employeeBasicDetails.joiningDate,
      },
      images,
      ...assetDetails,
      allocationHistory,
    };

    return returnData;
  } catch (error: any) {
    // Log error without request context (interactor doesn't have access to request)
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
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(500, error.message || 'Asset soft delete failed', 'ASSET_DELETE_FAILURE');
  }
};
