import {
  announcement,
  announcement_attachment,
  workspace_department,
  master_department,
  employee_information,
} from '@models';
import { Transaction, Op } from 'sequelize';

/* ---------- Payload Interfaces ---------- */
interface CreateAnnouncementPayload {
  id: string;
  workspaceId: string;
  title: string;
  description?: string;
  scheduledDate?: Date;
  targetType: 'all' | 'department' | 'employee';
  targetIds: string[];
  createdBy: string;
  updatedBy: string;
}

interface CreateAnnouncementAttachmentPayload {
  id: string;
  announcementId: string;
  documentUrl: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  metaData?: object;
  createdBy: string;
  updatedBy: string;
}

interface FindAllOptions {
  search?: string;
  offset?: number;
  limit?: number;
  sort?: string;
  workspaceId: string;
  targetType?: 'all' | 'department' | 'employee';
  targetId?: string; // For filtering by specific employee or department
}

class Announcements {
  /**
   * Find all announcements with pagination, search, and filtering.
   * @param {FindAllOptions} options - Query options.
   * @returns {Promise<{AnnouncementResult: any[]; totalCount: number}>} - List of announcements and total count.
   */
  static async findAll(
    options: FindAllOptions
  ): Promise<{ AnnouncementResult: any[]; totalCount: number }> {
    try {
      const { search, offset = 0, limit = 10, sort, workspaceId, targetType, targetId } = options;

      // Base where clause with workspace scope
      const whereClause: any = {
        is_active: true,
        is_deleted: false,
        workspace_id: workspaceId,
      };

      // Filter by target type if provided
      if (targetType) {
        whereClause.target_type = targetType;
      }

      // Filter by target ID (for employee or department specific queries)
      if (targetId && targetType) {
        whereClause.target_ids = {
          [Op.contains]: [targetId],
        };
      }

      // Sorting logic
      const orderClause: any =
        sort === 'desc'
          ? [['created_at', 'desc']]
          : sort === 'asc'
            ? [['created_at', 'asc']]
            : [['created_at', 'desc']];

      // Search conditions
      const searchConditions = buildAnnouncementSearchConditions(search);
      const andConditions: any[] = [];
      if (searchConditions.length > 0) {
        andConditions.push(...searchConditions);
      }

      // Include attachments
      const includeConditions: any[] = [
        {
          model: announcement_attachment,
          as: 'announcement_attachments',
          required: false,
          where: { is_deleted: false },
        },
      ];

      // Final query
      const { count, rows: AnnouncementResults } = await announcement.findAndCountAll({
        attributes: [
          'id',
          'workspace_id',
          'title',
          'description',
          'scheduled_date',
          'target_type',
          'target_ids',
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
        distinct: true,
      });

      // Resolve department and employee names from target_ids
      const resolvedAnnouncements = await Promise.all(
        AnnouncementResults.map(async ann => {
          const annData: any = ann.toJSON();

          // If target_type is 'department', resolve department names
          if (
            annData.target_type === 'department' &&
            Array.isArray(annData.target_ids) &&
            annData.target_ids.length > 0
          ) {
            try {
              const deptMappings = await workspace_department.findAll({
                where: {
                  id: { [Op.in]: annData.target_ids },
                  workspace_id: workspaceId,
                  is_deleted: false,
                },
                include: [
                  {
                    model: master_department,
                    as: 'department',
                    attributes: ['id', 'name'],
                    required: true,
                  },
                ],
                attributes: ['id'],
                raw: false,
              });

              // Convert to JSON to get nested structure, similar to workspace.ts pattern
              const deptNames = deptMappings
                .map((m: any) => {
                  const json = m.toJSON ? m.toJSON() : m;
                  return json.department?.name;
                })
                .filter((name: string | undefined) => name);

              annData.target_department_names = deptNames;
            } catch (error) {
              console.error('Error resolving department names:', error);
              annData.target_department_names = [];
            }
          }

          // If target_type is 'employee', resolve employee names
          if (
            annData.target_type === 'employee' &&
            Array.isArray(annData.target_ids) &&
            annData.target_ids.length > 0
          ) {
            try {
              const employees = await employee_information.findAll({
                where: {
                  id: { [Op.in]: annData.target_ids },
                  workspace_id: workspaceId,
                  is_deleted: false,
                },
                attributes: ['id', 'name'],
                raw: false,
              });

              // Convert to JSON to get plain object, similar to department pattern
              const empNames = employees
                .map((e: any) => {
                  const json = e.toJSON ? e.toJSON() : e;
                  return json.name;
                })
                .filter((name: string | undefined) => name);

              annData.target_employee_names = empNames;
            } catch (error) {
              console.error('Error resolving employee names:', error);
              annData.target_employee_names = [];
            }
          }

          return annData;
        })
      );

      return {
        AnnouncementResult: resolvedAnnouncements,
        totalCount: count,
      };
    } catch (error: any) {
      console.error('Announcements service findAll error:', error.message, error);
      throw new Error(error.message);
    }
  }

  /**
   * Find announcement by title, scheduled_date, and workspace_id (for duplicate check).
   * @param {string} title - Announcement title.
   * @param {Date | undefined} scheduledDate - Scheduled date.
   * @param {string} workspaceId - Workspace ID.
   * @returns {Promise<any>} - Existing announcement if found, null otherwise.
   */
  static async findByTitleAndDate(
    title: string,
    scheduledDate: Date | undefined,
    workspaceId: string
  ): Promise<any> {
    try {
      const whereClause: any = {
        title,
        workspace_id: workspaceId,
        is_deleted: false,
      };

      // If scheduledDate is provided, match the same date (compare date part only, ignore time)
      // If scheduledDate is null/undefined, check for announcements with null scheduled_date
      if (scheduledDate && scheduledDate instanceof Date && !isNaN(scheduledDate.getTime())) {
        // Normalize dates to compare only date part (ignore time)
        // Create new date objects to avoid mutating the original
        const inputDate = new Date(scheduledDate.getTime());
        // Set to start of day in UTC
        inputDate.setUTCHours(0, 0, 0, 0);

        const nextDay = new Date(inputDate.getTime());
        nextDay.setUTCDate(nextDay.getUTCDate() + 1);

        // Find announcements where scheduled_date falls within the same day
        // Sequelize can handle Date objects directly
        whereClause.scheduled_date = {
          [Op.gte]: inputDate,
          [Op.lt]: nextDay,
        };
      } else {
        // If no scheduledDate or invalid date, check for announcements with null scheduled_date
        // Use Op.is for NULL checks in Sequelize
        whereClause.scheduled_date = { [Op.is]: null };
      }

      const ann = await announcement.findOne({
        where: whereClause,
        attributes: ['id', 'title', 'scheduled_date'],
      });

      return ann ? ann.toJSON() : null;
    } catch (error: any) {
      console.error('Error finding announcement by title and date:', error.message, error);
      throw error;
    }
  }

  /**
   * Find announcement by ID.
   * @param {string} announcementId - Announcement ID.
   * @param {string} workspaceId - Workspace ID.
   * @returns {Promise<any>} - Announcement with all related data.
   */
  static async findById(announcementId: string, workspaceId: string): Promise<any> {
    try {
      const ann = await announcement.findOne({
        where: {
          id: announcementId,
          workspace_id: workspaceId,
          is_deleted: false,
        },
        attributes: [
          'id',
          'workspace_id',
          'title',
          'description',
          'scheduled_date',
          'target_type',
          'target_ids',
          'is_active',
          'created_at',
          'updated_at',
        ],
        include: [
          {
            model: announcement_attachment,
            as: 'announcement_attachments',
            attributes: ['id', 'document_url', 'file_name', 'file_size', 'file_type', 'meta_data'],
            required: false,
            where: { is_deleted: false, is_active: true },
          },
        ],
      });

      if (!ann) {
        return null;
      }

      const annData: any = ann.toJSON();

      // Resolve department names if target_type is 'department'
      if (
        annData.target_type === 'department' &&
        Array.isArray(annData.target_ids) &&
        annData.target_ids.length > 0
      ) {
        try {
          const deptMappings = await workspace_department.findAll({
            where: {
              id: { [Op.in]: annData.target_ids },
              workspace_id: workspaceId,
              is_deleted: false,
            },
            include: [
              {
                model: master_department,
                as: 'department',
                attributes: ['id', 'name'],
                required: true,
              },
            ],
            attributes: ['id'],
            raw: false,
          });

          const deptNames = deptMappings
            .map((m: any) => {
              // Access department from Sequelize instance
              const dept = m.department || (m.toJSON ? m.toJSON().department : null);
              return dept?.name || dept?.get?.('name');
            })
            .filter((name: string | undefined) => name);

          annData.target_department_names = deptNames;
        } catch (error) {
          console.error('Error resolving department names:', error);
          annData.target_department_names = [];
        }
      }

      // Resolve employee names if target_type is 'employee'
      if (
        annData.target_type === 'employee' &&
        Array.isArray(annData.target_ids) &&
        annData.target_ids.length > 0
      ) {
        try {
          const employees = await employee_information.findAll({
            where: {
              id: { [Op.in]: annData.target_ids },
              workspace_id: workspaceId,
              is_deleted: false,
            },
            attributes: ['id', 'name'],
            raw: false,
          });

          // Convert to JSON to get plain object, similar to department pattern
          const empNames = employees
            .map((e: any) => {
              const json = e.toJSON ? e.toJSON() : e;
              return json.name;
            })
            .filter((name: string | undefined) => name);

          annData.target_employee_names = empNames;
        } catch (error) {
          console.error('Error resolving employee names:', error);
          annData.target_employee_names = [];
        }
      }

      return annData;
    } catch (error: any) {
      console.error('Error fetching announcement by ID:', error.message, error);
      throw error;
    }
  }

  /**
   * Create announcement.
   * @param {CreateAnnouncementPayload} payload - Announcement data.
   * @param {Transaction} transaction - Sequelize transaction object.
   * @returns {Promise<any>} - Created announcement.
   */
  static async createAnnouncement(payload: CreateAnnouncementPayload, transaction: Transaction) {
    try {
      // Ensure target_ids is properly formatted for JSONB
      // For JSONB, Sequelize expects the value directly (array or null)
      // Empty array should be [] not null for JSONB
      const targetIdsValue = Array.isArray(payload.targetIds)
        ? payload.targetIds.length > 0
          ? payload.targetIds
          : []
        : [];

      const announcementData = await announcement.create(
        {
          id: payload.id,
          workspace_id: payload.workspaceId,
          title: payload.title,
          description: payload.description,
          scheduled_date: payload.scheduledDate,
          target_type: payload.targetType,
          target_ids: targetIdsValue, // Sequelize will handle JSONB conversion
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return announcementData.toJSON();
    } catch (error: any) {
      console.error('Error creating announcement:', error.message, error);
      throw new Error(error.message);
    }
  }

  /**
   * Create announcement attachment.
   * @param {CreateAnnouncementAttachmentPayload} payload - Attachment data.
   * @param {Transaction} transaction - Sequelize transaction object.
   * @returns {Promise<any>} - Created attachment.
   */
  static async createAnnouncementAttachment(
    payload: CreateAnnouncementAttachmentPayload,
    transaction: Transaction
  ) {
    try {
      const attachment = await announcement_attachment.create(
        {
          id: payload.id,
          announcement_id: payload.announcementId,
          document_url: payload.documentUrl,
          file_name: payload.fileName,
          file_size: payload.fileSize,
          file_type: payload.fileType,
          meta_data: payload.metaData,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return attachment.toJSON();
    } catch (error: any) {
      console.error('Error creating announcement attachment:', error.message, error);
      throw error;
    }
  }

  /**
   * Update an existing announcement.
   * @param {string} announcementId - Announcement ID.
   * @param {Partial<CreateAnnouncementPayload>} payload - Update data.
   * @param {Transaction} transaction - Sequelize transaction object.
   * @returns {Promise<any>} - Updated announcement.
   */
  static async updateAnnouncement(
    announcementId: string,
    payload: Partial<CreateAnnouncementPayload>,
    transaction: Transaction
  ) {
    try {
      const updateData: any = {
        updated_at: new Date(),
      };

      if (payload.title !== undefined) updateData.title = payload.title;
      if (payload.description !== undefined) updateData.description = payload.description;
      if (payload.scheduledDate !== undefined) updateData.scheduled_date = payload.scheduledDate;
      if (payload.targetType !== undefined) updateData.target_type = payload.targetType;
      if (payload.targetIds !== undefined) {
        updateData.target_ids = Array.isArray(payload.targetIds)
          ? payload.targetIds.length > 0
            ? payload.targetIds
            : []
          : [];
      }
      if (payload.updatedBy !== undefined) updateData.updated_by = payload.updatedBy;

      await announcement.update(updateData, {
        where: { id: announcementId, is_deleted: false },
        transaction,
      });

      // Fetch and return updated announcement
      const updatedAnnouncement = await announcement.findOne({
        where: { id: announcementId },
        transaction,
      });

      return updatedAnnouncement ? updatedAnnouncement.toJSON() : null;
    } catch (error: any) {
      console.error('Error updating announcement:', error.message, error);
      throw error;
    }
  }

  /**
   * Soft delete an announcement and all related attachments.
   * @param {string} announcementId - Announcement ID.
   * @param {string} deletedBy - User ID who deleted.
   * @returns {Promise<any>} - Update result.
   */
  static async softDeleteAnnouncement(announcementId: string, deletedBy: string) {
    const transaction = await announcement.sequelize!.transaction();
    try {
      // 1. Soft delete all attachments
      await announcement_attachment.update(
        {
          is_deleted: true,
          is_active: false,
          deleted_by: deletedBy,
          deleted_at: new Date(),
          updated_at: new Date(),
        },
        {
          where: { announcement_id: announcementId, is_deleted: false },
          transaction,
        }
      );

      // 2. Soft delete the announcement itself
      const result = await announcement.update(
        {
          is_deleted: true,
          is_active: false,
          deleted_by: deletedBy,
          deleted_at: new Date(),
          updated_at: new Date(),
        },
        {
          where: { id: announcementId },
          transaction,
        }
      );

      await transaction.commit();
      return result;
    } catch (error: any) {
      await transaction.rollback();
      console.error('Error on Soft Deleting an Announcement:', error.message, error);
      throw error;
    }
  }

  /**
   * Get announcements visible to a specific employee.
   * This includes:
   * - All announcements (target_type = 'all')
   * - Department announcements where employee's department is in target_ids
   * - Employee-specific announcements where employee ID is in target_ids
   * @param {string} employeeId - Employee ID.
   * @param {string} departmentId - Department ID (from employee's work details).
   * @param {string} workspaceId - Workspace ID.
   * @param {FindAllOptions} options - Additional query options.
   * @returns {Promise<{AnnouncementResult: any[]; totalCount: number}>} - List of visible announcements.
   */
  static async findAnnouncementsForEmployee(
    employeeId: string,
    departmentId: string | null,
    workspaceId: string,
    options: Omit<FindAllOptions, 'workspaceId' | 'targetType' | 'targetId'> = {}
  ): Promise<{ AnnouncementResult: any[]; totalCount: number }> {
    try {
      const { search, offset = 0, limit = 10, sort } = options;

      // Build conditions for visible announcements
      const visibleConditions: any[] = [
        // All announcements (visible to everyone)
        { target_type: 'all' },
      ];

      // Department announcements (if employee has a department)
      if (departmentId) {
        visibleConditions.push({
          target_type: 'department',
          target_ids: {
            [Op.contains]: [departmentId],
          },
        });
      }

      // Employee-specific announcements
      visibleConditions.push({
        target_type: 'employee',
        target_ids: {
          [Op.contains]: [employeeId],
        },
      });

      // Base where clause
      const whereClause: any = {
        is_active: true,
        is_deleted: false,
        workspace_id: workspaceId,
        [Op.or]: visibleConditions,
      };

      // Sorting
      const orderClause: any =
        sort === 'desc'
          ? [['created_at', 'desc']]
          : sort === 'asc'
            ? [['created_at', 'asc']]
            : [['created_at', 'desc']];

      // Search conditions
      const searchConditions = buildAnnouncementSearchConditions(search);
      const andConditions: any[] = [];
      if (searchConditions.length > 0) {
        andConditions.push(...searchConditions);
      }

      // Include attachments
      const includeConditions: any[] = [
        {
          model: announcement_attachment,
          as: 'announcement_attachments',
          required: false,
          where: { is_deleted: false },
        },
      ];

      // Final query
      const { count, rows: AnnouncementResults } = await announcement.findAndCountAll({
        attributes: [
          'id',
          'workspace_id',
          'title',
          'description',
          'scheduled_date',
          'target_type',
          'target_ids',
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
        distinct: true,
      });

      return {
        AnnouncementResult: AnnouncementResults.map(ann => ann.toJSON()),
        totalCount: count,
      };
    } catch (error: any) {
      console.error(
        'Announcements service findAnnouncementsForEmployee error:',
        error.message,
        error
      );
      throw new Error(error.message);
    }
  }
}

/**
 * Build search conditions for announcement queries.
 * @param {string} search - Search query string.
 * @returns {any[]} - Array of search conditions.
 */
function buildAnnouncementSearchConditions(search?: string) {
  if (!search) return [];
  return [
    {
      [Op.or]: [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ],
    },
  ];
}

export { Announcements };
