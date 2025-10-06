import { Workspace } from '@services';

/**
 * Retrieves a workspace logo by its ID.
 *
 * @param {string} workspaceId - Workspace ID to find.
 * @returns {Promise<string | null | undefined>} - A promise that resolves to the workspace logo as a string, null if not found, or undefined if an error occurs.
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
