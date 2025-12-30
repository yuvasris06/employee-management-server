import {
  assets_information,
  asset_image,
  asset_user_information,
  employee_information,
  employee_work_detail,
  master_department,
  user,
} from '@models';
import { Transaction, Op, Sequelize } from 'sequelize';
import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';

/* ---------- Payload Interfaces ---------- */
interface CreateAssetInformationPayload {
  id: string;
  workspaceId: string;
  assetTag: string;
  assetName: string;
  modelName?: string;
  category?: string;
  assetType?: string;
  amount?: number;
  identificationName?: string;
  identificationType?: string;
  condition?: string;
  remarks?: string;
  createdBy: string;
  updatedBy: string;
}

interface CreateAssetImagePayload {
  id: string;
  assetId: string;
  documentUrl: string;
  metaData?: object;
  createdBy: string;
  updatedBy: string;
}

interface CreateAssetUserInformationPayload {
  id: string;
  assetId: string;
  assignedTo?: string;
  assignedBy?: string;
  maintainedBy?: string;
  assignedFrom?: string;
  assignedUntil?: string;
  remarks?: string;
  createdBy: string;
  updatedBy: string;
}

interface FindAllOptions {
  search?: string;
  offset?: number;
  limit?: number;
  sort?: string;
  workspaceId: string;
}

class Assets {
  /**
   * Find all assets with pagination, search, and filtering.
   * @param {FindAllOptions} options - Query options.
   * @returns {Promise<{AssetResult: any[]; totalCount: number}>} - List of assets and total count.
   */
  static async findAll(
    options: FindAllOptions
  ): Promise<{ AssetResult: any[]; totalCount: number }> {
    try {
      const { search, offset = 0, limit = 10, sort, workspaceId } = options;

      // Base where clause with workspace scope
      const whereClause: any = {
        is_active: true,
        is_deleted: false,
        workspace_id: workspaceId,
      };

      // Sorting logic
      const orderClause: any =
        sort === 'desc'
          ? [['asset_name', 'desc']]
          : sort === 'asc'
            ? [['asset_name', 'asc']]
            : [['created_at', 'desc']];

      // Search conditions
      const searchConditions = buildAssetSearchConditions(search);
      const andConditions: any[] = [];
      if (searchConditions.length > 0) {
        andConditions.push(...searchConditions);
      }

      // Include conditions for associations
      const includeConditions: any[] = [
        // Include asset images
        {
          model: asset_image,
          as: 'asset_images',
          required: false,
          where: { is_deleted: false },
        },
        // Include asset user information (assignment) - get the latest one
        {
          model: asset_user_information,
          as: 'asset_user_informations',
          required: false,
          where: { is_deleted: false },
          limit: 1,
          order: [['created_at', 'DESC']],
          include: [
            // Include assigned employee information
            {
              model: employee_information,
              as: 'assigned_to_employee_information',
              attributes: ['id', 'name', 'email', 'employee_code', 'profile_pic'],
              required: false,
              include: [
                {
                  model: employee_work_detail,
                  as: 'employee_work_details',
                  attributes: ['id', 'joining_date', 'department', 'created_at'],
                  required: false,
                  where: { is_deleted: false, is_active: true },
                  separate: true, // Separate query for better performance with limit
                  limit: 1,
                  order: [['created_at', 'DESC']],
                  include: [
                    {
                      model: master_department,
                      as: 'department_master_department',
                      required: false,
                      attributes: ['id', 'name'],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ];

      // Final query
      const { count, rows: AssetResults } = await assets_information.findAndCountAll({
        attributes: [
          'id',
          'workspace_id',
          'asset_tag',
          'asset_name',
          'model_name',
          'category',
          'asset_type',
          'amount',
          'condition',
          'remarks',
          'is_active',
          'created_at',
          'updated_at',
        ],
        include: includeConditions,
        order: orderClause,
        where: {
          ...whereClause,
          ...(andConditions.length > 0 && { [Op.and]: andConditions }),
        },
        limit,
        offset,
        distinct: true, // Important for correct count when using includes
      });

      return {
        AssetResult: AssetResults.map(asset => asset.toJSON()),
        totalCount: count,
      };
    } catch (error: any) {
      console.error('Assets service findAll error:', error.message, error);
      throw new Error(error.message);
    }
  }

  /**
   * Find an asset by asset tag.
   * @param {string} assetTag - The asset tag.
   * @returns {Promise<any>} - The asset object if found, null otherwise.
   */
  static async findByAssetTag(assetTag: string) {
    try {
      const asset = await assets_information.findOne({
        where: { asset_tag: assetTag, is_deleted: false },
      });
      return asset ? asset.toJSON() : null;
    } catch (error: any) {
      console.error('Error finding asset by tag:', error.message, error);
      throw new Error(error.message);
    }
  }

  /**
   * Create asset basic information.
   * @param {CreateAssetInformationPayload} payload - Asset information data.
   * @param {Transaction} transaction - Sequelize transaction object.
   * @returns {Promise<any>} - Created asset information.
   */
  static async createAssetInformation(
    payload: CreateAssetInformationPayload,
    transaction: Transaction
  ) {
    try {
      const assetInformation = await assets_information.create(
        {
          id: payload.id,
          workspace_id: payload.workspaceId,
          asset_tag: payload.assetTag,
          asset_name: payload.assetName,
          model_name: payload.modelName,
          category: payload.category,
          asset_type: payload.assetType,
          amount: payload.amount,
          identification_name: payload.identificationName,
          identification_type: payload.identificationType,
          condition: payload.condition,
          remarks: payload.remarks,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return assetInformation.toJSON();
    } catch (error: any) {
      const originalError = error?.parent || error?.original || error;
      console.error('Error creating asset information:', {
        message: error.message,
        name: error.name,
        originalMessage: originalError?.message,
        originalName: originalError?.name,
        sql: error?.sql,
        parameters: error?.parameters,
        fullError: error,
      });
      throw error; // Re-throw original error to preserve error type
    }
  }

  /**
   * Create asset image.
   * @param {CreateAssetImagePayload} payload - Asset image data.
   * @param {Transaction} transaction - Sequelize transaction object.
   * @returns {Promise<any>} - Created asset image.
   */
  static async createAssetImage(payload: CreateAssetImagePayload, transaction: Transaction) {
    try {
      const assetImage = await asset_image.create(
        {
          id: payload.id,
          asset_id: payload.assetId,
          document_url: payload.documentUrl,
          meta_data: payload.metaData,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return assetImage.toJSON();
    } catch (error: any) {
      const originalError = error?.parent || error?.original || error;
      console.error('Error creating asset image:', {
        message: error.message,
        name: error.name,
        originalMessage: originalError?.message,
        originalName: originalError?.name,
        sql: error?.sql,
        parameters: error?.parameters,
        fullError: error,
      });
      throw error; // Re-throw original error to preserve error type
    }
  }

  /**
   * Create asset user information (assignment).
   * @param {CreateAssetUserInformationPayload} payload - Asset user information data.
   * @param {Transaction} transaction - Sequelize transaction object.
   * @returns {Promise<any>} - Created asset user information.
   */
  static async createAssetUserInformation(
    payload: CreateAssetUserInformationPayload,
    transaction: Transaction
  ) {
    try {
      // Convert date string to date string for DATEONLY field (Sequelize DATEONLY expects string 'YYYY-MM-DD')
      const assignedFromDate: string | undefined = payload.assignedFrom
        ? typeof payload.assignedFrom === 'string'
          ? payload.assignedFrom
          : new Date(payload.assignedFrom).toISOString().split('T')[0]
        : undefined;

      const assignedUntilDate: string | undefined = payload.assignedUntil
        ? typeof payload.assignedUntil === 'string'
          ? payload.assignedUntil
          : new Date(payload.assignedUntil).toISOString().split('T')[0]
        : undefined;

      const assetUserInfo = await asset_user_information.create(
        {
          id: payload.id,
          asset_id: payload.assetId,
          assigned_to: payload.assignedTo,
          assigned_by: payload.assignedBy,
          maintained_by: payload.maintainedBy,
          assigned_from: assignedFromDate,
          assigned_until: assignedUntilDate,
          remarks: payload.remarks,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return assetUserInfo.toJSON();
    } catch (error: any) {
      const originalError = error?.parent || error?.original || error;
      console.error('Error creating asset user information:', {
        message: error.message,
        name: error.name,
        originalMessage: originalError?.message,
        originalName: originalError?.name,
        sql: error?.sql,
        parameters: error?.parameters,
        constraint: error?.parent?.constraint || originalError?.constraint,
        table: error?.parent?.table || originalError?.table,
        fullError: error,
      });
      console.error('Payload:', JSON.stringify(payload, null, 2));
      throw error; // Re-throw original error to preserve error type
    }
  }

  /**
   * Find asset by ID with all related information.
   * @param {string} assetId - Asset ID.
   * @param {string} workspaceId - Workspace ID.
   * @returns {Promise<any>} - Asset with all related data.
   */
  static async findById(assetId: string, workspaceId: string): Promise<any> {
    try {
      const asset = await assets_information.findOne({
        where: {
          id: assetId,
          workspace_id: workspaceId,
          is_deleted: false,
        },
        attributes: [
          'id',
          'asset_tag',
          'asset_name',
          'model_name',
          'category',
          'asset_type',
          'amount',
          'identification_name',
          'identification_type',
          'condition',
          'remarks',
          'is_active',
          'created_at',
        ],
        include: [
          // Asset Images
          {
            model: asset_image,
            as: 'asset_images',
            attributes: ['id', 'document_url', 'meta_data'],
            required: false,
            where: { is_deleted: false, is_active: true },
          },
          // Asset User Information (All Allocation History)
          {
            model: asset_user_information,
            as: 'asset_user_informations',
            attributes: [
              'id',
              'assigned_to',
              'assigned_by',
              'maintained_by',
              'assigned_from',
              'assigned_until',
              'remarks',
              'is_active',
              'created_at',
            ],
            required: false,
            where: { is_deleted: false },
            separate: true, // Separate query for better performance
            order: [['created_at', 'DESC']],
            include: [
              // Assigned To Employee
              {
                model: employee_information,
                as: 'assigned_to_employee_information',
                attributes: ['id', 'name', 'email', 'employee_code', 'profile_pic'],
                required: false,
                include: [
                  {
                    model: employee_work_detail,
                    as: 'employee_work_details',
                    attributes: ['id', 'joining_date', 'department', 'created_at'],
                    required: false,
                    where: { is_deleted: false, is_active: true },
                    separate: true, // Separate query for better performance with limit
                    limit: 1,
                    order: [['created_at', 'DESC']],
                    include: [
                      {
                        model: master_department,
                        as: 'department_master_department',
                        attributes: ['id', 'name'],
                        required: false,
                      },
                    ],
                  },
                ],
              },
              // Maintained By Employee
              {
                model: employee_information,
                as: 'maintained_by_employee_information',
                attributes: ['id', 'name'],
                required: false,
              },
              // Assigned By User (with employee info to get name)
              {
                model: user,
                as: 'assigned_by_user',
                attributes: ['id', 'email_id'],
                required: false,
                include: [
                  {
                    model: employee_information,
                    as: 'user_employee_informations',
                    attributes: ['id', 'name', 'email'],
                    required: false,
                  },
                ],
              },
            ],
          },
        ],
      });

      return asset ? asset.toJSON() : null;
    } catch (error: any) {
      console.error('Error fetching asset by ID:', error.message, error);
      throw error;
    }
  }

  /**
   * Update asset basic information.
   * @param {string} assetId - Asset ID.
   * @param {Partial<CreateAssetInformationPayload>} payload - Asset information data.
   * @param {Transaction} transaction - Sequelize transaction object.
   * @returns {Promise<any>} - Updated asset information.
   */
  static async updateAssetInformation(
    assetId: string,
    payload: Partial<CreateAssetInformationPayload>,
    transaction: Transaction
  ) {
    try {
      const updateData: any = {
        updated_at: new Date(),
      };

      if (payload.assetName !== undefined) updateData.asset_name = payload.assetName;
      if (payload.modelName !== undefined) updateData.model_name = payload.modelName;
      if (payload.category !== undefined) updateData.category = payload.category;
      if (payload.assetType !== undefined) updateData.asset_type = payload.assetType;
      if (payload.assetTag !== undefined) updateData.asset_tag = payload.assetTag;
      if (payload.amount !== undefined) updateData.amount = payload.amount;
      if (payload.identificationName !== undefined)
        updateData.identification_name = payload.identificationName;
      if (payload.identificationType !== undefined)
        updateData.identification_type = payload.identificationType;
      if (payload.condition !== undefined) updateData.condition = payload.condition;
      if (payload.remarks !== undefined) updateData.remarks = payload.remarks;
      if (payload.updatedBy !== undefined) updateData.updated_by = payload.updatedBy;

      await assets_information.update(updateData, {
        where: { id: assetId },
        transaction,
      });

      const updatedAsset = await assets_information.findByPk(assetId, { transaction });
      return updatedAsset ? updatedAsset.toJSON() : null;
    } catch (error: any) {
      console.error('Error updating asset information:', error.message, error);
      throw error;
    }
  }

  /**
   * Delete all asset images for an asset.
   * @param {string} assetId - Asset ID.
   * @param {Transaction} transaction - Sequelize transaction object.
   */
  static async deleteAssetImages(assetId: string, transaction: Transaction) {
    try {
      await asset_image.update(
        {
          is_deleted: true,
          is_active: false,
          updated_at: new Date(),
        },
        {
          where: { asset_id: assetId, is_deleted: false },
          transaction,
        }
      );
    } catch (error: any) {
      console.error('Error deleting asset images:', error.message, error);
      throw error;
    }
  }

  /**
   * Update asset images (delete old and create new).
   * @param {string} assetId - Asset ID.
   * @param {Array<{documentUrl: string; metaData?: object}>} images - New images data.
   * @param {string} createdBy - User ID who created.
   * @param {string} updatedBy - User ID who updated.
   * @param {Transaction} transaction - Sequelize transaction object.
   * @returns {Promise<any[]>} - Created asset images.
   */
  static async updateAssetImages(
    assetId: string,
    images: Array<{ documentUrl: string; metaData?: object }>,
    createdBy: string,
    updatedBy: string,
    transaction: Transaction
  ) {
    try {
      // Delete old images (soft delete)
      await Assets.deleteAssetImages(assetId, transaction);

      // Create new images
      const createdImages = [];
      for (const image of images) {
        const imagePayload: CreateAssetImagePayload = {
          id: uuidv4(),
          assetId,
          documentUrl: image.documentUrl,
          metaData: image.metaData,
          createdBy,
          updatedBy,
        };
        const created = await Assets.createAssetImage(imagePayload, transaction);
        createdImages.push(created);
      }

      return createdImages;
    } catch (error: any) {
      console.error('Error updating asset images:', error.message, error);
      throw error;
    }
  }

  /**
   * End previous active assignment (set assigned_until date).
   * @param {string} assetId - Asset ID.
   * @param {string} endDate - End date (YYYY-MM-DD format).
   * @param {string} updatedBy - User ID who updated.
   * @param {Transaction} transaction - Sequelize transaction object.
   */
  static async endPreviousAssignment(
    assetId: string,
    endDate: string,
    updatedBy: string,
    transaction: Transaction
  ) {
    try {
      const endDateFormatted =
        typeof endDate === 'string' ? endDate : new Date(endDate).toISOString().split('T')[0];

      await asset_user_information.update(
        {
          assigned_until: endDateFormatted,
          updated_by: updatedBy,
          updated_at: new Date(),
        },
        {
          where: {
            asset_id: assetId,
            is_deleted: false,
            assigned_until: Sequelize.literal('NULL'),
          } as any,
          transaction,
        }
      );
    } catch (error: any) {
      console.error('Error ending previous assignment:', error.message, error);
      throw error;
    }
  }

  /**
   * Update or create asset user information (assignment).
   * @param {string} assetId - Asset ID.
   * @param {Partial<CreateAssetUserInformationPayload>} payload - Asset user information data.
   * @param {Transaction} transaction - Sequelize transaction object.
   * @returns {Promise<any>} - Updated or created asset user information.
   */
  static async updateAssetUserInformation(
    assetId: string,
    payload: Partial<CreateAssetUserInformationPayload>,
    transaction: Transaction
  ) {
    try {
      // If assignment fields are provided, we need to either:
      // 1. Update existing active assignment, OR
      // 2. End previous assignment and create new one

      const hasNewAssignment = payload.assignedTo || payload.assignedFrom || payload.assignedBy;

      if (hasNewAssignment) {
        // Check if there's an active assignment
        const activeAssignment = await asset_user_information.findOne({
          where: {
            asset_id: assetId,
            is_deleted: false,
            assigned_until: Sequelize.literal('NULL'),
          } as any,
          transaction,
        });

        if (activeAssignment) {
          // If assignedUntil is provided, end the previous assignment
          if (payload.assignedUntil) {
            await Assets.endPreviousAssignment(
              assetId,
              payload.assignedUntil,
              payload.updatedBy!,
              transaction
            );
            // Create new assignment
            const newAssignmentPayload: CreateAssetUserInformationPayload = {
              id: uuidv4(),
              assetId,
              assignedTo: payload.assignedTo,
              assignedBy: payload.assignedBy,
              maintainedBy: payload.maintainedBy,
              assignedFrom: payload.assignedFrom,
              assignedUntil: payload.assignedUntil,
              remarks: payload.remarks,
              createdBy: payload.createdBy!,
              updatedBy: payload.updatedBy!,
            };
            return await Assets.createAssetUserInformation(newAssignmentPayload, transaction);
          } else {
            // Update existing assignment
            const updateData: any = {
              updated_at: new Date(),
            };

            if (payload.assignedTo !== undefined) updateData.assigned_to = payload.assignedTo;
            if (payload.assignedBy !== undefined) updateData.assigned_by = payload.assignedBy;
            if (payload.maintainedBy !== undefined) updateData.maintained_by = payload.maintainedBy;
            if (payload.assignedFrom !== undefined) {
              updateData.assigned_from =
                typeof payload.assignedFrom === 'string'
                  ? payload.assignedFrom
                  : new Date(payload.assignedFrom).toISOString().split('T')[0];
            }
            if (payload.remarks !== undefined) updateData.remarks = payload.remarks;
            if (payload.updatedBy !== undefined) updateData.updated_by = payload.updatedBy;

            await asset_user_information.update(updateData, {
              where: { id: activeAssignment.id },
              transaction,
            });

            const updated = await asset_user_information.findByPk(activeAssignment.id, {
              transaction,
            });
            return updated ? updated.toJSON() : null;
          }
        } else {
          // No active assignment, create new one
          const newAssignmentPayload: CreateAssetUserInformationPayload = {
            id: uuidv4(),
            assetId,
            assignedTo: payload.assignedTo,
            assignedBy: payload.assignedBy,
            maintainedBy: payload.maintainedBy,
            assignedFrom: payload.assignedFrom,
            assignedUntil: payload.assignedUntil,
            remarks: payload.remarks,
            createdBy: payload.createdBy!,
            updatedBy: payload.updatedBy!,
          };
          return await Assets.createAssetUserInformation(newAssignmentPayload, transaction);
        }
      }

      return null;
    } catch (error: any) {
      console.error('Error updating asset user information:', error.message, error);
      throw error;
    }
  }

  /**
   * Soft delete an asset and all related records (images and assignments).
   * @param {string} assetId - Asset ID.
   * @param {string} deletedBy - User ID who deleted.
   * @returns {Promise<any>} - Update result.
   */
  static async softDeleteAsset(assetId: string, deletedBy: string) {
    const transaction = await sequelize.transaction();
    try {
      // 1. Soft delete all asset images
      await asset_image.update(
        {
          is_deleted: true,
          is_active: false,
          deleted_by: deletedBy,
          deleted_at: new Date(),
          updated_at: new Date(),
        },
        {
          where: { asset_id: assetId, is_deleted: false },
          transaction,
        }
      );

      // 2. Soft delete all asset user informations (assignments)
      await asset_user_information.update(
        {
          is_deleted: true,
          is_active: false,
          deleted_by: deletedBy,
          deleted_at: new Date(),
          updated_at: new Date(),
        },
        {
          where: { asset_id: assetId, is_deleted: false },
          transaction,
        }
      );

      // 3. Soft delete the asset itself
      const result = await assets_information.update(
        {
          is_deleted: true,
          is_active: false,
          deleted_by: deletedBy,
          deleted_at: new Date(),
          updated_at: new Date(),
        },
        {
          where: { id: assetId },
          transaction,
        }
      );

      await transaction.commit();
      return result;
    } catch (error: any) {
      await transaction.rollback();
      console.error('Error on Soft Deleting an Asset:', error.message, error);
      throw error;
    }
  }
}

/**
 * Build search conditions for asset queries.
 * @param {string} search - Search query string.
 * @returns {any[]} - Array of search conditions.
 */
function buildAssetSearchConditions(search?: string) {
  if (!search) return [];
  return [
    {
      [Op.or]: [
        { asset_name: { [Op.iLike]: `%${search}%` } },
        { asset_tag: { [Op.iLike]: `%${search}%` } },
        { category: { [Op.iLike]: `%${search}%` } },
        { model_name: { [Op.iLike]: `%${search}%` } },
      ],
    },
  ];
}

export { Assets };
