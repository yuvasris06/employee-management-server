import { AppError } from '@helpers';
import { EmployeeBasicInfoService } from '@services';

/**
 * Get employee basic information (name, profile pic) by workspace
 * @param workspaceId - The workspace ID
 * @returns Promise with array of employee basic info
 */
export const getEmployeeBasicInfoByWorkspace = async (workspaceId: string) => {
  try {
    if (!workspaceId || workspaceId.trim() === '') {
      throw new AppError(400, 'Workspace ID is required', 'MISSING_WORKSPACE_ID');
    }

    const employees = await EmployeeBasicInfoService.findByWorkspace(workspaceId);

    return {
      employees: employees || [],
    };
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      500,
      error.message || 'Failed to fetch employee basic information',
      'FETCH_FAILED'
    );
  }
};
