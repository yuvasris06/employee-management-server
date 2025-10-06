import { workspace } from '@models';
import { NotFoundError } from '@helpers';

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
}

export { Workspace };
