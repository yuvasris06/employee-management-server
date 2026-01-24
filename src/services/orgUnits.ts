import {
  org_unit,
  org_unit_head,
  org_unit_employee,
  employee_information,
  employee_work_detail,
  master_designation,
  master_department,
  employee_reporting,
} from '@models';
import { Op, Transaction } from 'sequelize';

/* ---------- Payload Interfaces ---------- */
interface CreateOrgUnitPayload {
  id: string;
  workspaceId: string;
  parentOrgUnitId?: string | null;
  name: string;
  description?: string;
  unitType?: string;
  displayAsPersonCard?: boolean;
  hierarchyLevel?: number;
  metadata?: object;
  createdBy: string;
  updatedBy: string;
}

interface UpdateOrgUnitPayload {
  name?: string;
  description?: string;
  parentOrgUnitId?: string | null;
  unitType?: string;
  displayAsPersonCard?: boolean;
  hierarchyLevel?: number;
  metadata?: object;
  isActive?: boolean;
  updatedBy: string;
}

interface FindAllOptions {
  search?: string;
  offset?: number;
  limit?: number;
  sort?: string;
  workspaceId: string;
  parentOrgUnitId?: string | null; // null means root units only
}

interface CreateOrgUnitHeadPayload {
  id: string;
  workspaceId: string;
  orgUnitId: string;
  employeeId: string;
  effectiveFrom?: Date;
  effectiveTo?: Date;
  createdBy: string;
  updatedBy: string;
}

interface CreateOrgUnitEmployeePayload {
  id: string;
  workspaceId: string;
  orgUnitId: string;
  employeeId: string;
  isPrimary?: boolean;
  effectiveFrom?: Date;
  effectiveTo?: Date;
  createdBy: string;
  updatedBy: string;
}

/* ---------- Helper Functions ---------- */
function buildSearchConditions(search: string = '') {
  const conditions: any[] = [];
  if (search) {
    conditions.push(
      { name: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } }
    );
  }
  return conditions;
}

/* ---------- Service Class ---------- */
class OrgUnits {
  /**
   * Find all org units with pagination and search
   */
  static async findAll(
    options: FindAllOptions
  ): Promise<{ orgUnits: org_unit[]; totalCount: number }> {
    try {
      const { search, offset = 0, limit = 10, sort, workspaceId, parentOrgUnitId } = options;

      const whereClause: any = {
        is_active: true,
        is_deleted: false,
        workspace_id: workspaceId,
      };

      // Filter by parent org unit
      if (parentOrgUnitId !== undefined) {
        if (parentOrgUnitId === null) {
          // Root units only (no parent)
          whereClause.parent_org_unit_id = null;
        } else {
          whereClause.parent_org_unit_id = parentOrgUnitId;
        }
      }

      // Sorting
      const orderClause: any =
        sort === 'desc'
          ? [['name', 'DESC']]
          : sort === 'asc'
            ? [['name', 'ASC']]
            : [['created_at', 'DESC']];

      // Search conditions
      const searchConditions = buildSearchConditions(search);
      const andConditions: any[] = [];
      if (searchConditions.length > 0) {
        andConditions.push({ [Op.or]: searchConditions });
      }

      const { count, rows: orgUnitResults } = await org_unit.findAndCountAll({
        attributes: [
          'id',
          'workspace_id',
          'parent_org_unit_id',
          'name',
          'description',
          'unit_type',
          'display_as_person_card',
          'hierarchy_level',
          'metadata',
          'is_active',
          'created_at',
          'updated_at',
        ],
        include: [
          {
            model: org_unit,
            as: 'parent_org_unit',
            attributes: ['id', 'name'],
            required: false,
          },
        ],
        order: orderClause,
        where: {
          ...whereClause,
          ...(andConditions.length > 0 && { [Op.and]: andConditions }),
        },
        limit,
        offset,
      });

      return {
        orgUnits: orgUnitResults.map(ou => ou.toJSON()),
        totalCount: count,
      };
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  /**
   * Find org unit by ID with related data
   */
  static async findById(orgUnitId: string, workspaceId: string): Promise<any> {
    try {
      const orgUnit = await org_unit.findOne({
        where: {
          id: orgUnitId,
          workspace_id: workspaceId,
          is_deleted: false,
        },
        attributes: [
          'id',
          'workspace_id',
          'parent_org_unit_id',
          'name',
          'description',
          'is_active',
          'created_at',
          'updated_at',
          'created_by',
          'updated_by',
        ],
        include: [
          {
            model: org_unit,
            as: 'parent_org_unit',
            attributes: ['id', 'name', 'description'],
            required: false,
          },
          {
            model: org_unit_head,
            as: 'org_unit_heads',
            where: {
              is_active: true,
              is_deleted: false,
            },
            required: false,
            include: [
              {
                model: employee_information,
                as: 'employee',
                attributes: ['id', 'name', 'email', 'profile_pic'],
                required: false,
              },
            ],
          },
          {
            model: org_unit_employee,
            as: 'org_unit_employees',
            where: {
              is_active: true,
              is_deleted: false,
            },
            required: false,
            include: [
              {
                model: employee_information,
                as: 'employee',
                attributes: ['id', 'name', 'email', 'profile_pic'],
                required: false,
              },
            ],
          },
        ],
      });

      return orgUnit ? orgUnit.toJSON() : null;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  /**
   * Create a new org unit
   */
  static async create(payload: CreateOrgUnitPayload, transaction?: Transaction): Promise<org_unit> {
    try {
      const orgUnit = await org_unit.create(
        {
          id: payload.id,
          workspace_id: payload.workspaceId,
          parent_org_unit_id: payload.parentOrgUnitId ?? undefined, // Convert null to undefined for Sequelize
          name: payload.name,
          description: payload.description,
          unit_type: payload.unitType || 'DEPARTMENT',
          display_as_person_card: payload.displayAsPersonCard ?? false,
          hierarchy_level: payload.hierarchyLevel ?? 0,
          metadata: payload.metadata || {},
          is_active: true,
          is_deleted: false,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return orgUnit;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  /**
   * Update an org unit
   */
  static async update(
    orgUnitId: string,
    workspaceId: string,
    payload: UpdateOrgUnitPayload,
    transaction?: Transaction
  ): Promise<[number, org_unit[]]> {
    try {
      const updateData: any = {
        updated_by: payload.updatedBy,
        updated_at: new Date(),
      };

      if (payload.name !== undefined) updateData.name = payload.name;
      if (payload.description !== undefined) updateData.description = payload.description;
      if (payload.parentOrgUnitId !== undefined)
        updateData.parent_org_unit_id = payload.parentOrgUnitId;
      if (payload.unitType !== undefined) updateData.unit_type = payload.unitType;
      if (payload.displayAsPersonCard !== undefined)
        updateData.display_as_person_card = payload.displayAsPersonCard;
      if (payload.hierarchyLevel !== undefined) updateData.hierarchy_level = payload.hierarchyLevel;
      if (payload.metadata !== undefined) updateData.metadata = payload.metadata;
      if (payload.isActive !== undefined) updateData.is_active = payload.isActive;

      const result = await org_unit.update(updateData, {
        where: {
          id: orgUnitId,
          workspace_id: workspaceId,
          is_deleted: false,
        },
        transaction,
        returning: true,
      });

      return result;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  /**
   * Soft delete an org unit
   */
  static async delete(
    orgUnitId: string,
    workspaceId: string,
    deletedBy: string,
    transaction?: Transaction
  ): Promise<number> {
    try {
      const result = await org_unit.update(
        {
          is_deleted: true,
          is_active: false,
          deleted_by: deletedBy,
          deleted_at: new Date(),
          updated_by: deletedBy,
          updated_at: new Date(),
        },
        {
          where: {
            id: orgUnitId,
            workspace_id: workspaceId,
            is_deleted: false,
          },
          transaction,
        }
      );

      return result[0];
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  /**
   * Get org unit tree (hierarchical structure) with employees
   */
  static async getTree(workspaceId: string, parentId: string | null = null): Promise<any[]> {
    try {
      const whereClause: any = {
        workspace_id: workspaceId,
        is_active: true,
        is_deleted: false,
      };

      if (parentId === null) {
        whereClause.parent_org_unit_id = null;
      } else {
        whereClause.parent_org_unit_id = parentId;
      }

      // First, get the org units without employees to ensure we get all units
      const units = await org_unit.findAll({
        where: whereClause,
        attributes: [
          'id',
          'name',
          'description',
          'parent_org_unit_id',
          'unit_type',
          'display_as_person_card',
          'hierarchy_level',
          'metadata',
        ],
        order: [
          ['hierarchy_level', 'ASC'],
          ['name', 'ASC'],
        ],
      });

      // Then, for each unit, fetch its employees separately
      const tree = await Promise.all(
        units.map(async (unit: any) => {
          const unitJson = unit.toJSON();

          // Fetch employees for this org unit with their work details, designation, and reporting relationships
          const employeeRelations = await org_unit_employee.findAll({
            where: {
              org_unit_id: unitJson.id,
              workspace_id: workspaceId,
              is_active: true,
              is_deleted: false,
            },
            include: [
              {
                model: employee_information,
                as: 'employee',
                attributes: ['id', 'name', 'email', 'profile_pic'],
                required: false,
                where: {
                  is_deleted: false,
                },
                include: [
                  {
                    model: employee_work_detail,
                    as: 'employee_work_details',
                    // Don't limit attributes - get all fields like in Employees.findById
                    required: false,
                    include: [
                      {
                        model: master_department,
                        as: 'department_master_department',
                        attributes: ['id', 'name'],
                        required: false,
                      },
                      {
                        model: master_designation,
                        as: 'designation_master_designation',
                        attributes: ['id', 'name', 'hierarchy_level'],
                        required: false,
                      },
                    ],
                    order: [['created_at', 'DESC']], // Get most recent work detail first
                    limit: 1, // Only get the most recent work detail
                  },
                  {
                    model: employee_reporting,
                    as: 'employee_reportings',
                    attributes: ['id', 'manager_id', 'employee_id'],
                    required: false,
                    where: {
                      is_active: true,
                      is_deleted: false,
                    },
                    limit: 1, // Get the most recent/active reporting relationship
                  },
                ],
              },
            ],
          });

          // Extract employees from org_unit_employees with designation/role and manager relationships
          const employees = employeeRelations
            .map((empRel: any) => {
              const empRelJson = empRel.toJSON();
              const emp = empRelJson.employee;
              if (!emp) return null;

              // Get designation from work details
              const workDetails = emp.employee_work_details || [];
              const activeWorkDetail =
                workDetails.find((wd: any) => wd.is_active && !wd.is_deleted) || workDetails[0];

              // CRITICAL: Get designation name and hierarchy_level from master_designations table
              // Priority: designation_master_designation.name > activeWorkDetail.role > 'Employee'
              let designation = 'Employee';
              let hierarchyLevel: number | null = null;
              let departmentName = unitJson.name; // Default to org unit name

              if (activeWorkDetail) {
                // Check designation from master table first
                if (activeWorkDetail.designation_master_designation?.name) {
                  designation = activeWorkDetail.designation_master_designation.name;
                  // Get hierarchy_level from designation (0-7: Executive to Entry Level)
                  hierarchyLevel =
                    activeWorkDetail.designation_master_designation.hierarchy_level ?? null;
                } else if (activeWorkDetail.role) {
                  designation = activeWorkDetail.role;
                }

                // Get department name from employee work details (master_departments table)
                if (activeWorkDetail.department_master_department?.name) {
                  departmentName = activeWorkDetail.department_master_department.name;
                }
              }

              // Get manager_id from employee_reporting (for building dynamic hierarchy)
              const reportingRelations = emp.employee_reportings || [];
              const activeReporting =
                reportingRelations.find((r: any) => r.is_active && !r.is_deleted) ||
                reportingRelations[0];
              const managerId = activeReporting?.manager_id || null;

              return {
                id: emp.id,
                name: emp.name || 'Unknown',
                email: emp.email || '',
                profilePic: emp.profile_pic || '',
                nodeType: 'person',
                role: designation, // Use actual designation from database (e.g., "Senior Developer")
                designation: designation, // Also include as separate field for frontend logic
                hierarchyLevel: hierarchyLevel, // Hierarchy level (0-7: Executive to Entry Level)
                managerId: managerId, // Include manager_id for building dynamic hierarchy
                department: departmentName, // Use actual department name from database
                children: [],
                subordinatesCount: 0,
                level: hierarchyLevel ?? 999, // Use hierarchyLevel or high number for sorting
              };
            })
            .filter((emp: any) => emp !== null);

          // Get child org units recursively
          const children = await this.getTree(workspaceId, unitJson.id);

          // Combine employees and child org units
          const allChildren = [...employees, ...children];

          return {
            ...unitJson,
            children: allChildren,
            employees: employees,
          };
        })
      );

      return tree;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  /**
   * Create org unit head
   */
  static async createHead(
    payload: CreateOrgUnitHeadPayload,
    transaction?: Transaction
  ): Promise<org_unit_head> {
    try {
      // Deactivate previous heads for this org unit
      await org_unit_head.update(
        {
          is_active: false,
          effective_to: new Date().toISOString().split('T')[0],
          updated_by: payload.updatedBy,
          updated_at: new Date(),
        },
        {
          where: {
            org_unit_id: payload.orgUnitId,
            is_active: true,
            is_deleted: false,
          },
          transaction,
        }
      );

      const effectiveFrom = payload.effectiveFrom
        ? payload.effectiveFrom instanceof Date
          ? payload.effectiveFrom.toISOString().split('T')[0]
          : payload.effectiveFrom
        : new Date().toISOString().split('T')[0];

      const effectiveTo = payload.effectiveTo
        ? payload.effectiveTo instanceof Date
          ? payload.effectiveTo.toISOString().split('T')[0]
          : payload.effectiveTo
        : undefined;

      const head = await org_unit_head.create(
        {
          id: payload.id,
          workspace_id: payload.workspaceId,
          org_unit_id: payload.orgUnitId,
          employee_id: payload.employeeId,
          effective_from: effectiveFrom,
          effective_to: effectiveTo,
          is_active: true,
          is_deleted: false,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return head;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  /**
   * Create org unit employee
   */
  static async createEmployee(
    payload: CreateOrgUnitEmployeePayload,
    transaction?: Transaction
  ): Promise<org_unit_employee> {
    try {
      // If this is primary, unset other primary employees
      if (payload.isPrimary) {
        await org_unit_employee.update(
          {
            is_primary: false,
            updated_by: payload.updatedBy,
            updated_at: new Date(),
          },
          {
            where: {
              employee_id: payload.employeeId,
              is_active: true,
              is_deleted: false,
            },
            transaction,
          }
        );
      }

      const effectiveFrom = payload.effectiveFrom
        ? payload.effectiveFrom instanceof Date
          ? payload.effectiveFrom.toISOString().split('T')[0]
          : payload.effectiveFrom
        : new Date().toISOString().split('T')[0];

      const effectiveTo = payload.effectiveTo
        ? payload.effectiveTo instanceof Date
          ? payload.effectiveTo.toISOString().split('T')[0]
          : payload.effectiveTo
        : undefined;

      const orgUnitEmployee = await org_unit_employee.create(
        {
          id: payload.id,
          workspace_id: payload.workspaceId,
          org_unit_id: payload.orgUnitId,
          employee_id: payload.employeeId,
          is_primary: payload.isPrimary || false,
          effective_from: effectiveFrom,
          effective_to: effectiveTo,
          is_active: true,
          is_deleted: false,
          created_by: payload.createdBy,
          updated_by: payload.updatedBy,
          created_at: new Date(),
          updated_at: new Date(),
        },
        { transaction }
      );

      return orgUnitEmployee;
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  /**
   * Remove employee from org unit
   */
  static async removeEmployee(
    orgUnitEmployeeId: string,
    workspaceId: string,
    updatedBy: string,
    transaction?: Transaction
  ): Promise<number> {
    try {
      const result = await org_unit_employee.update(
        {
          is_active: false,
          is_deleted: true,
          updated_by: updatedBy,
          updated_at: new Date(),
        },
        {
          where: {
            id: orgUnitEmployeeId,
            workspace_id: workspaceId,
            is_deleted: false,
          },
          transaction,
        }
      );

      return result[0];
    } catch (error: any) {
      throw new Error(error.message);
    }
  }

  /**
   * Remove employee from org structure (removes all org structure relationships)
   * This does NOT delete the employee - only removes them from org structure
   */
  static async removeEmployeeFromOrgStructure(
    employeeId: string,
    workspaceId: string,
    updatedBy: string,
    transaction?: Transaction
  ): Promise<{ removed: boolean; message: string }> {
    try {
      // Remove all org unit employee assignments
      await org_unit_employee.update(
        {
          is_active: false,
          is_deleted: true,
          updated_by: updatedBy,
          updated_at: new Date(),
        },
        {
          where: {
            employee_id: employeeId,
            workspace_id: workspaceId,
            is_deleted: false,
          },
          transaction,
        }
      );

      // Remove all org unit head assignments
      await org_unit_head.update(
        {
          is_active: false,
          is_deleted: true,
          updated_by: updatedBy,
          updated_at: new Date(),
        },
        {
          where: {
            employee_id: employeeId,
            workspace_id: workspaceId,
            is_deleted: false,
          },
          transaction,
        }
      );

      // Remove all employee reporting relationships (where employee is the employee or manager)
      await employee_reporting.update(
        {
          is_active: false,
          is_deleted: true,
          updated_by: updatedBy,
          updated_at: new Date(),
        },
        {
          where: {
            [Op.or]: [
              { employee_id: employeeId },
              { manager_id: employeeId },
            ],
            is_deleted: false,
          },
          transaction,
        }
      );

      return {
        removed: true,
        message: 'Employee removed from org structure successfully',
      };
    } catch (error: any) {
      throw new Error(error.message);
    }
  }
}

export default OrgUnits;
export type {
  CreateOrgUnitPayload,
  UpdateOrgUnitPayload,
  FindAllOptions,
  CreateOrgUnitHeadPayload,
  CreateOrgUnitEmployeePayload,
};
