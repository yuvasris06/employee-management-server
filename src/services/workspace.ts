import {
  workspace,
  workspace_department,
  workspace_designation,
  master_department,
  master_designation,
} from '@models';
import { NotFoundError } from '@helpers';

type DesignationRowWithDetails = {
  id: string;
  created_at: Date;
  updated_at: Date;
  designation: { id: number; name: string; description: string | null };
};

/**
 * A class representing a database query to retrieve workspace information.
 *
 * @class Workspace
 * @static
 * @throws {Error} Throws an error if there's an issue with constructing the query.
 */
class Workspace {
  /**
   * Finds a workspace logo by workspace ID.
   *
   * @param {string} workspaceId - Workspace ID to find.
   * @returns {Promise<string | null | undefined>} - A promise that resolves to the workspace logo as a string, null if not found, or undefined if an error occurs.
   * @throws {NotFoundError} - Throws an error if the workspace is not found.
   * @throws {Error} - Throws an error if the query fails.
   */
  static async findWorkspaceLog(workspaceId: string): Promise<string | null | undefined> {
    try {
      const result = await workspace.findByPk(workspaceId);

      if (!result) {
        throw new NotFoundError('Workspace not found');
      }

      return result.toJSON().workspace_logo;
    } catch (error: any) {
      console.error('Workspace error:', error.message, error);
      throw new Error(error.message);
    }
  }

  /**
   * Finds all departments linked to a workspace.
   *
   * @param {string} workspaceId - Workspace ID to filter mappings.
   * @returns {Promise<Array<{ id: number; name: string; workspaceDepartmentId: string }>>}
   */
  static async findWorkspaceDepartments(workspaceId: string): Promise<
    Array<{
      id: number;
      name: string;
      description: string | null;
      workspaceDepartmentId: string;
      createdOn: Date | null;
      updatedOn: Date | null;
    }>
  > {
    try {
      const mappings = await workspace_department.findAll({
        where: { workspace_id: workspaceId, is_deleted: false },
        attributes: ['id', 'created_at', 'updated_at'], // Include workspace_department fields
        include: [
          {
            model: master_department,
            as: 'department',
            attributes: ['id', 'name', 'description'],
            required: true,
          },
        ],
        order: [[{ model: master_department, as: 'department' }, 'name', 'ASC']],
        raw: true, // Use raw: true with nest: true for proper nested structure
        nest: true,
      });

      const rows = mappings as unknown as Array<{
        id: string;
        created_at: Date;
        updated_at: Date;
        department: { id: number; name: string; description: string | null };
      }>;

      return rows.map(m => ({
        id: m.department.id, // master_department.id
        name: m.department.name,
        description: m.department.description || null,
        workspaceDepartmentId: m.id, // workspace_department.id (UUID)
        createdOn: m.created_at || null,
        updatedOn: m.updated_at || null,
      }));
    } catch (error: unknown) {
      const err = error as Error & { message: string };
      console.error('Workspace error:', err.message, error);
      throw new Error(err.message);
    }
  }

  /**
   * Finds all designations linked to a workspace.
   *
   * @param {string} workspaceId - Workspace ID to filter mappings.
   * @returns {Promise<Array<{ id: number; name: string }>>}
   */
  static async findWorkspaceDesignations(workspaceId: string): Promise<
    Array<{
      id: number;
      name: string;
      description: string | null;
      workspaceDesignationId: string;
      createdOn: Date | null;
      updatedOn: Date | null;
    }>
  > {
    try {
      const mappings = await workspace_designation.findAll({
        where: { workspace_id: workspaceId, is_deleted: false },
        attributes: ['id', 'created_at', 'updated_at'], // Include workspace_designation fields
        include: [
          {
            model: master_designation,
            as: 'designation',
            attributes: ['id', 'name', 'description'],
            required: true,
          },
        ],
        order: [[{ model: master_designation, as: 'designation' }, 'name', 'ASC']],
        raw: true, // Use raw: true with nest: true for proper nested structure
        nest: true,
      });

      const rows = mappings as unknown as DesignationRowWithDetails[];

      return rows.map(m => ({
        id: m.designation.id, // master_designation.id
        name: m.designation.name,
        description: m.designation.description || null,
        workspaceDesignationId: m.id, // workspace_designation.id (UUID)
        createdOn: m.created_at || null,
        updatedOn: m.updated_at || null,
      }));
    } catch (error: unknown) {
      const err = error as Error & { message: string };
      console.error('Workspace error:', err.message, error);
      throw new Error(err.message);
    }
  }
}

export { Workspace };
