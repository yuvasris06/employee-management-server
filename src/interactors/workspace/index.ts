import { Workspace, Auth } from '@services';
import {
  workspace_department,
  workspace_designation,
  master_department,
  master_designation,
} from '@models';
import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';

/**
 * Retrieves a workspace logo by its ID.
 *
 * @param {string} workspaceId - Workspace ID to find.
 * @returns {Promise<string | null | undefined>}
 * @throws {Error} - Throws an error if the query fails.
 */
export const getWorkspaceLogo = async (workspaceId: string): Promise<string | null | undefined> => {
  try {
    const workspaceLogo = await Workspace.findWorkspaceLog(workspaceId);
    return workspaceLogo;
  } catch (error: any) {
    console.error('Workspace error:', error.message, error);
    throw new Error(error.message);
  }
};

/**
 * Gets available departments (from master, not yet linked to workspace)
 * Note: This function is temporarily disabled as findAvailableDepartments doesn't exist in Workspace service
 */
export const getAvailableDepartments = async (
  workspaceId: string
): Promise<Array<{ id: number; name: string; description: string | null }>> => {
  try {
    // TODO: Implement findAvailableDepartments in Workspace service
    // For now, return empty array to prevent errors
    return [];
  } catch (error: any) {
    console.error('Workspace error:', error.message, error);
    throw new Error(error.message);
  }
};

/**
 * Retrieves departments for a workspace.
 * @param workspaceId
 */
export const getWorkspaceDepartments = async (
  workspaceId: string
): Promise<
  Array<{
    id: number;
    name: string;
    description: string | null;
    workspaceDepartmentId: string;
    createdOn: Date | null;
    updatedOn: Date | null;
  }>
> => {
  try {
    return await Workspace.findWorkspaceDepartments(workspaceId);
  } catch (error: any) {
    console.error('Workspace error:', error.message, error);
    throw new Error(error.message);
  }
};

/**
 * Retrieves designations for a workspace.
 * @param workspaceId
 */
export const getWorkspaceDesignations = async (
  workspaceId: string
): Promise<
  Array<{
    id: number;
    name: string;
    description: string | null;
    workspaceDesignationId: string;
    createdOn: Date | null;
    updatedOn: Date | null;
  }>
> => {
  try {
    return await Workspace.findWorkspaceDesignations(workspaceId);
  } catch (error: any) {
    console.error('Workspace error:', error.message, error);
    throw new Error(error.message);
  }
};

/**
 * Adds a department to workspace by creating a link in workspace_departments
 */
export interface AddWorkspaceDepartmentPayload {
  workspaceId: string;
  departmentId: number; // This is master_departments.id
  userId: string;
}

export const addWorkspaceDepartment = async (
  payload: AddWorkspaceDepartmentPayload
): Promise<any> => {
  // Changed return type to any to resolve TS4023 error
  const transaction = await sequelize.transaction();

  try {
    const { workspaceId, departmentId, userId } = payload;

    // Check if already exists (including soft-deleted)
    const existing = await workspace_department.findOne({
      where: {
        workspace_id: workspaceId,
        department_id: departmentId,
      },
      transaction,
    });

    if (existing) {
      // If soft-deleted, restore it
      if (existing.is_deleted) {
        await existing.update(
          {
            is_deleted: false,
            is_active: true,
            updated_by: userId,
            updated_at: new Date(),
          },
          { transaction }
        );
        await transaction.commit();
        return existing.toJSON();
      }
      throw new Error('Department already added to workspace');
    }

    // Create new link
    const workspaceDept = await Auth.createWorkspaceDepartment(
      {
        id: uuidv4(),
        workspaceId,
        departmentId,
        createdBy: userId,
        updatedBy: userId,
      },
      transaction
    );

    await transaction.commit();
    return workspaceDept;
  } catch (error: any) {
    await transaction.rollback();
    throw error;
  }
};

/**
 * Adds a designation to workspace by creating a link in workspace_designations
 */
export interface AddWorkspaceDesignationPayload {
  workspaceId: string;
  designationId: number; // This is master_designations.id
  userId: string;
}

export const addWorkspaceDesignation = async (
  payload: AddWorkspaceDesignationPayload
): Promise<any> => {
  const transaction = await sequelize.transaction();

  try {
    const { workspaceId, designationId, userId } = payload;

    // Check if already exists (including soft-deleted)
    const existing = await workspace_designation.findOne({
      where: {
        workspace_id: workspaceId,
        designation_id: designationId,
      },
      transaction,
    });

    if (existing) {
      // If soft-deleted, restore it
      if (existing.is_deleted) {
        await existing.update(
          {
            is_deleted: false,
            is_active: true,
            updated_by: userId,
            updated_at: new Date(),
          },
          { transaction }
        );
        await transaction.commit();
        return existing.toJSON();
      }
      throw new Error('Designation already added to workspace');
    }

    // Create new link
    const workspaceDesig = await Auth.createWorkspaceDesignation(
      {
        id: uuidv4(),
        workspaceId,
        designationId,
        createdBy: userId,
        updatedBy: userId,
      },
      transaction
    );

    await transaction.commit();
    return workspaceDesig;
  } catch (error: any) {
    await transaction.rollback();
    console.error('Error adding workspace designation:', error);
    throw error;
  }
};

/**
 * Creates a new department in master_departments table ONLY (does not add to workspace)
 */
export interface CreateMasterDepartmentPayload {
  name: string;
  description?: string;
}

export const createMasterDepartment = async (
  payload: CreateMasterDepartmentPayload
): Promise<any> => {
  const transaction = await sequelize.transaction();

  try {
    const { name, description } = payload;
    const trimmedName = name.trim();

    // Check if master department already exists (case-insensitive)
    let masterDept = await master_department.findOne({
      where: {
        name: { [Op.iLike]: trimmedName },
        is_active: true,
      },
      transaction,
    });

    // If exists, return it
    if (masterDept) {
      await transaction.commit();
      return masterDept.toJSON();
    }

    // Create in master_departments table
    const deptId: number | null = await master_department.max('id', { transaction });
    const count = await master_department.count({ transaction });
    const newId = deptId ? deptId + 1 : count > 0 ? count + 1 : 1;

    masterDept = await master_department.create(
      {
        id: newId,
        name: trimmedName,
        description: description?.trim() || undefined,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      { transaction }
    );

    await transaction.commit();
    return masterDept.toJSON();
  } catch (error: any) {
    await transaction.rollback();
    console.error('Error creating master department:', error);
    throw new Error(`Failed to create master department: ${error.message}`);
  }
};

/**
 * Creates a new department in master and adds it to workspace in one operation
 * @deprecated Use createMasterDepartment + addWorkspaceDepartment separately
 */
export interface CreateAndAddWorkspaceDepartmentPayload {
  workspaceId: string;
  name: string;
  description?: string;
  userId: string;
}

export const createAndAddWorkspaceDepartment = async (
  payload: CreateAndAddWorkspaceDepartmentPayload
): Promise<any> => {
  const transaction = await sequelize.transaction();

  try {
    const { workspaceId, name, description, userId } = payload;

    // ============================================================
    // STEP 1: Create in master_departments table (Global catalog)
    // ============================================================
    // Check if master department already exists (case-insensitive)
    let masterDept = await master_department.findOne({
      where: {
        name: { [Op.iLike]: name.trim() },
        is_active: true,
      },
      transaction,
    });

    // If not exists, create it in master_departments table
    if (!masterDept) {
      try {
        // Calculate next ID
        const deptId: number | null = await master_department.max('id', { transaction });
        const count = await master_department.count({ transaction });
        const newId = deptId ? deptId + 1 : count > 0 ? count + 1 : 1;

        console.log('[createAndAddWorkspaceDepartment] Creating master department:', {
          name: name.trim(),
          newId,
          deptId,
          count,
        });

        // Create in master_departments table (FIRST STEP)
        masterDept = await master_department.create(
          {
            id: newId,
            name: name.trim(),
            description: description?.trim() || undefined,
            is_active: true,
            created_at: new Date(),
            updated_at: new Date(),
          },
          { transaction }
        );

        console.log('[createAndAddWorkspaceDepartment] Master department created:', {
          id: masterDept?.id,
          name: masterDept?.name,
          hasId: !!masterDept?.id,
        });

        // Verify the creation was successful and has an ID
        if (!masterDept) {
          throw new Error('Department creation returned null');
        }

        // Get the ID from the created model
        const createdId = masterDept.id;
        if (!createdId) {
          console.error(
            '[createAndAddWorkspaceDepartment] Created department has no ID, attempting reload...'
          );
          // Try to reload the model
          masterDept = await master_department.findByPk(newId, { transaction });
          if (!masterDept || !masterDept.id) {
            throw new Error(
              `Department was created but could not retrieve ID. Expected ID: ${newId}`
            );
          }
        }
      } catch (createError: any) {
        console.error('[createAndAddWorkspaceDepartment] Error creating master department:', {
          error: createError.message,
          stack: createError.stack,
          name: createError.name,
        });
        throw new Error(`Failed to create master department: ${createError.message}`);
      }
    }

    // Final validation - ensure we have a valid master department with ID
    if (!masterDept || masterDept.id === undefined || masterDept.id === null) {
      console.error('Master department validation failed:', { masterDept, hasId: masterDept?.id });
      throw new Error('Failed to create or retrieve master department: ID is missing');
    }

    const departmentId = masterDept.id;

    // ============================================================
    // STEP 2: Create link in workspace_departments table
    // ============================================================
    // Check if already linked to workspace (including soft-deleted)
    const existing = await workspace_department.findOne({
      where: {
        workspace_id: workspaceId,
        department_id: departmentId,
      },
      transaction,
    });

    if (existing) {
      // If soft-deleted, restore it
      if (existing.is_deleted) {
        await existing.update(
          {
            is_deleted: false,
            is_active: true,
            updated_by: userId,
            updated_at: new Date(),
          },
          { transaction }
        );
        await transaction.commit();
        return existing.toJSON();
      }
      throw new Error('Department already added to workspace');
    }

    // Create link in workspace_departments table (SECOND STEP)
    // This links the master department to the user's workspace
    const workspaceDept = await Auth.createWorkspaceDepartment(
      {
        id: uuidv4(),
        workspaceId,
        departmentId, // Reference to master_departments.id
        createdBy: userId,
        updatedBy: userId,
      },
      transaction
    );

    await transaction.commit();
    return workspaceDept;
  } catch (error: any) {
    await transaction.rollback();
    throw error;
  }
};

/**
 * Removes a designation from workspace by soft-deleting the link
 */
export interface RemoveWorkspaceDesignationPayload {
  workspaceDesignationId: string; // This is workspace_designations.id (UUID)
  userId: string;
}

export const removeWorkspaceDesignation = async (
  payload: RemoveWorkspaceDesignationPayload
): Promise<void> => {
  const transaction = await sequelize.transaction();

  try {
    const { workspaceDesignationId, userId } = payload;

    // Find the workspace designation link
    const workspaceDesig = await workspace_designation.findOne({
      where: {
        id: workspaceDesignationId,
        is_deleted: false,
      },
      transaction,
    });

    if (!workspaceDesig) {
      throw new Error('Workspace designation not found');
    }

    // Soft delete the link
    await workspaceDesig.update(
      {
        is_deleted: true,
        is_active: false,
        deleted_by: userId,
        deleted_at: new Date(),
        updated_by: userId,
        updated_at: new Date(),
      },
      { transaction }
    );

    await transaction.commit();
  } catch (error: any) {
    await transaction.rollback();
    console.error('Error removing workspace designation:', error);
    throw error;
  }
};

/**
 * Creates a new designation in master_designations table ONLY (does not add to workspace)
 */
export interface CreateMasterDesignationPayload {
  name: string;
  description?: string;
}

export const createMasterDesignation = async (
  payload: CreateMasterDesignationPayload
): Promise<any> => {
  const transaction = await sequelize.transaction();

  try {
    const { name, description } = payload;
    const trimmedName = name.trim();

    // Check if master designation already exists (case-insensitive)
    let masterDesig = await master_designation.findOne({
      where: {
        name: { [Op.iLike]: trimmedName },
        is_active: true,
      },
      transaction,
    });

    // If exists, return it
    if (masterDesig) {
      await transaction.commit();
      return masterDesig.toJSON();
    }

    // Create in master_designations table
    const desigId: number | null = await master_designation.max('id', { transaction });
    const count = await master_designation.count({ transaction });
    const newId = desigId ? desigId + 1 : count > 0 ? count + 1 : 1;

    masterDesig = await master_designation.create(
      {
        id: newId,
        name: trimmedName,
        description: description?.trim() || undefined,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      { transaction }
    );

    await transaction.commit();
    return masterDesig.toJSON();
  } catch (error: any) {
    await transaction.rollback();
    console.error('Error creating master designation:', error);
    throw new Error(`Failed to create master designation: ${error.message}`);
  }
};
