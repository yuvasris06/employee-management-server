import {
  workspace,
  workspace_department,
  workspace_designation,
  master_department,
  master_designation,
} from '@models';
import { NotFoundError } from '@helpers';

type SimpleMaster = { id: number; name: string };
type DesignationRow = { designation: SimpleMaster };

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
  static async findWorkspaceDepartments(
    workspaceId: string
  ): Promise<Array<{ id: number; name: string; workspaceDepartmentId: string }>> {
    try {
      const mappings = await workspace_department.findAll({
        where: { workspace_id: workspaceId, is_deleted: false },
        attributes: ['id'], // Include workspace_department.id
        include: [
          {
            model: master_department,
            as: 'department',
            attributes: ['id', 'name'],
            required: true,
          },
        ],
        order: [[{ model: master_department, as: 'department' }, 'name', 'ASC']],
        raw: true,
        nest: true,
      });

      const rows = mappings as unknown as Array<{ id: string; department: SimpleMaster }>;
      return rows.map(m => ({
        id: m.department.id, // master_department.id (for backward compatibility)
        name: m.department.name,
        workspaceDepartmentId: m.id, // workspace_department.id (UUID) for announcements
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
  static async findWorkspaceDesignations(
    workspaceId: string
  ): Promise<Array<{ id: number; name: string }>> {
    try {
      const mappings = await workspace_designation.findAll({
        where: { workspace_id: workspaceId, is_deleted: false },
        include: [
          {
            model: master_designation,
            as: 'designation',
            attributes: ['id', 'name'],
            required: true,
          },
        ],
        order: [[{ model: master_designation, as: 'designation' }, 'name', 'ASC']],
        raw: true,
        nest: true,
      });

      const rows = mappings as unknown as DesignationRow[];
      return rows.map(m => ({ id: m.designation.id, name: m.designation.name }));
    } catch (error: unknown) {
      const err = error as Error & { message: string };
      console.error('Workspace error:', err.message, error);
      throw new Error(err.message);
    }
  }
}

export { Workspace };
