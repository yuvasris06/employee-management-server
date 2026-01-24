import { v4 as uuidv4 } from 'uuid';
import { sequelize } from '@utils';
import { OrgUnits, Employees } from '@services';
import { AppError } from '@helpers';

/* ---------- Payload Interfaces ---------- */
interface Payload {
  offset?: number;
  limit?: number;
  search?: string;
  sort?: string;
  workspaceId: string;
  parentOrgUnitId?: string | null;
}

interface CreateOrgUnitPayload {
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

interface GetOrgUnitByIdPayload {
  id: string;
  workspaceId: string;
}

interface DeleteOrgUnitPayload {
  id: string;
  workspaceId: string;
  deletedBy: string;
}

interface CreateOrgUnitHeadPayload {
  workspaceId: string;
  orgUnitId: string;
  employeeId: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  createdBy: string;
  updatedBy: string;
}

interface CreateOrgUnitEmployeePayload {
  workspaceId: string;
  orgUnitId: string;
  employeeId: string;
  managerId?: string; // Optional: ID of the manager (for employee_reporting relationship)
  isPrimary?: boolean;
  effectiveFrom?: string;
  effectiveTo?: string;
  createdBy: string;
  updatedBy: string;
}

interface RemoveOrgUnitEmployeePayload {
  orgUnitEmployeeId: string;
  workspaceId: string;
  updatedBy: string;
}

/**
 * Retrieves a list of org units with pagination and search capabilities.
 */
export const getOrgUnits = async (
  options: Payload
): Promise<{
  page: any[];
  count: number;
  totalCount: number;
}> => {
  try {
    const { offset = 0, limit = 10, search = '', sort, workspaceId, parentOrgUnitId } = options;

    const { orgUnits, totalCount } = await OrgUnits.findAll({
      search,
      offset,
      limit,
      sort,
      workspaceId,
      parentOrgUnitId,
    });

    return {
      page: orgUnits,
      count: orgUnits.length,
      totalCount,
    };
  } catch (error: any) {
    throw new Error(error.message);
  }
};

/**
 * Retrieves a single org unit by ID.
 */
export const getOrgUnitById = async (payload: GetOrgUnitByIdPayload): Promise<any> => {
  try {
    const orgUnit = await OrgUnits.findById(payload.id, payload.workspaceId);

    if (!orgUnit) {
      throw new AppError(404, 'Org unit not found');
    }

    return orgUnit;
  } catch (error: any) {
    throw error instanceof AppError ? error : new Error(error.message);
  }
};

/**
 * Creates a new org unit.
 */
export const createOrgUnit = async (payload: CreateOrgUnitPayload): Promise<any> => {
  const transaction = await sequelize.transaction();

  try {
    const orgUnitId = uuidv4();

    const orgUnit = await OrgUnits.create(
      {
        id: orgUnitId,
        workspaceId: payload.workspaceId,
        parentOrgUnitId: payload.parentOrgUnitId,
        name: payload.name,
        description: payload.description,
        unitType: payload.unitType,
        displayAsPersonCard: payload.displayAsPersonCard,
        hierarchyLevel: payload.hierarchyLevel,
        metadata: payload.metadata,
        createdBy: payload.createdBy,
        updatedBy: payload.updatedBy,
      },
      transaction
    );

    await transaction.commit();

    return {
      orgUnitId: orgUnit.id,
      message: 'Org unit created successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    throw new Error(error.message);
  }
};

/**
 * Updates an existing org unit.
 */
export const updateOrgUnit = async (
  orgUnitId: string,
  workspaceId: string,
  payload: UpdateOrgUnitPayload
): Promise<any> => {
  const transaction = await sequelize.transaction();

  try {
    const [updatedCount] = await OrgUnits.update(orgUnitId, workspaceId, payload, transaction);

    if (updatedCount === 0) {
      throw new AppError(404, 'Org unit not found');
    }

    await transaction.commit();

    return {
      message: 'Org unit updated successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    throw error instanceof AppError ? error : new Error(error.message);
  }
};

/**
 * Soft deletes an org unit.
 */
export const deleteOrgUnit = async (payload: DeleteOrgUnitPayload): Promise<any> => {
  const transaction = await sequelize.transaction();

  try {
    const deletedCount = await OrgUnits.delete(
      payload.id,
      payload.workspaceId,
      payload.deletedBy,
      transaction
    );

    if (deletedCount === 0) {
      throw new AppError(404, 'Org unit not found');
    }

    await transaction.commit();

    return {
      message: 'Org unit deleted successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    throw error instanceof AppError ? error : new Error(error.message);
  }
};

/**
 * Gets the org unit tree (hierarchical structure).
 */
export const getOrgUnitTree = async (workspaceId: string): Promise<any[]> => {
  try {
    const tree = await OrgUnits.getTree(workspaceId);
    return tree || []; // Ensure we always return an array
  } catch (error: any) {
    throw new Error(error.message);
  }
};

/**
 * Creates an org unit head.
 */
export const createOrgUnitHead = async (payload: CreateOrgUnitHeadPayload): Promise<any> => {
  const transaction = await sequelize.transaction();

  try {
    const headId = uuidv4();

    const head = await OrgUnits.createHead(
      {
        id: headId,
        workspaceId: payload.workspaceId,
        orgUnitId: payload.orgUnitId,
        employeeId: payload.employeeId,
        effectiveFrom: payload.effectiveFrom ? new Date(payload.effectiveFrom) : undefined,
        effectiveTo: payload.effectiveTo ? new Date(payload.effectiveTo) : undefined,
        createdBy: payload.createdBy,
        updatedBy: payload.updatedBy,
      },
      transaction
    );

    await transaction.commit();

    return {
      headId: head.id,
      message: 'Org unit head created successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    throw new Error(error.message);
  }
};

/**
 * Creates an org unit employee assignment.
 * Also creates employee_reporting relationship if managerId is provided.
 */
export const createOrgUnitEmployee = async (
  payload: CreateOrgUnitEmployeePayload
): Promise<any> => {
  const transaction = await sequelize.transaction();

  try {
    const employeeId = uuidv4();

    const orgUnitEmployee = await OrgUnits.createEmployee(
      {
        id: employeeId,
        workspaceId: payload.workspaceId,
        orgUnitId: payload.orgUnitId,
        employeeId: payload.employeeId,
        isPrimary: payload.isPrimary,
        effectiveFrom: payload.effectiveFrom ? new Date(payload.effectiveFrom) : undefined,
        effectiveTo: payload.effectiveTo ? new Date(payload.effectiveTo) : undefined,
        createdBy: payload.createdBy,
        updatedBy: payload.updatedBy,
      },
      transaction
    );

    // ✅ CRITICAL: Create employee_reporting relationship if managerId is provided
    // This is what builds the org chart hierarchy
    if (payload.managerId) {
      const { employee_reporting } = await import('@models');

      // Check if reporting relationship already exists
      const existingReporting = await employee_reporting.findOne({
        where: {
          employee_id: payload.employeeId,
          is_active: true,
          is_deleted: false,
        },
        transaction,
      });

      if (existingReporting) {
        // Update existing relationship
        await existingReporting.update(
          {
            manager_id: payload.managerId,
            updated_by: payload.updatedBy,
            updated_at: new Date(),
          },
          { transaction }
        );
      } else {
        // Create new reporting relationship
        await employee_reporting.create(
          {
            id: uuidv4(),
            employee_id: payload.employeeId,
            manager_id: payload.managerId,
            workspace_id: payload.workspaceId,
            is_active: true,
            is_deleted: false,
            created_by: payload.createdBy,
            updated_by: payload.updatedBy,
            created_at: new Date(),
            updated_at: new Date(),
          },
          { transaction }
        );
      }
    }

    await transaction.commit();

    return {
      orgUnitEmployeeId: orgUnitEmployee.id,
      message: 'Employee assigned to org unit successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    throw new Error(error.message);
  }
};

/**
 * Removes an employee from an org unit.
 */
export const removeOrgUnitEmployee = async (
  payload: RemoveOrgUnitEmployeePayload
): Promise<any> => {
  const transaction = await sequelize.transaction();

  try {
    const deletedCount = await OrgUnits.removeEmployee(
      payload.orgUnitEmployeeId,
      payload.workspaceId,
      payload.updatedBy,
      transaction
    );

    if (deletedCount === 0) {
      throw new AppError(404, 'Org unit employee assignment not found');
    }

    await transaction.commit();

    return {
      message: 'Employee removed from org unit successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    throw error instanceof AppError ? error : new Error(error.message);
  }
};

/**
 * Remove employee from org structure and soft delete employee
 * This removes all org structure relationships AND soft deletes the employee from employee list
 */
interface RemoveEmployeeFromOrgStructurePayload {
  employeeId: string;
  workspaceId: string;
  updatedBy: string;
}

export const removeEmployeeFromOrgStructure = async (
  payload: RemoveEmployeeFromOrgStructurePayload
): Promise<{ employeeId: string; message: string }> => {
  const transaction = await sequelize.transaction();

  try {
    // First, verify employee exists
    const employee = await Employees.findById(payload.employeeId, payload.workspaceId);
    
    if (!employee) {
      await transaction.rollback();
      throw new AppError(404, 'Employee not found', 'EMPLOYEE_NOT_FOUND');
    }

    // Soft delete the employee - this handles:
    // 1. Soft delete employee_information (removes from employee list)
    // 2. Remove all org structure relationships (org_unit_employee, org_unit_head, employee_reporting)
    // 3. Soft delete work details
    // All in one atomic operation
    await Employees.softDeleteEmployee(
      payload.employeeId,
      payload.updatedBy,
      transaction
    );

    await transaction.commit();

    return {
      employeeId: payload.employeeId,
      message: 'Employee removed from org structure and deleted successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(500, 'Failed to remove employee from org structure', 'ORG_STRUCTURE_REMOVE_FAILURE');
  }
};
