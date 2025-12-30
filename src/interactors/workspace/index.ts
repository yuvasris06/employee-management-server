import { Workspace } from '@services';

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
 * Retrieves departments for a workspace.
 * @param workspaceId
 */
export const getWorkspaceDepartments = async (
  workspaceId: string
): Promise<Array<{ id: number; name: string; workspaceDepartmentId: string }>> => {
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
): Promise<Array<{ id: number; name: string }>> => {
  try {
    return await Workspace.findWorkspaceDesignations(workspaceId);
  } catch (error: any) {
    console.error('Workspace error:', error.message, error);
    throw new Error(error.message);
  }
};
