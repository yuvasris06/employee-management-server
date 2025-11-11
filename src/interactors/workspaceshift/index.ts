import { WorkspaceShiftService } from '@services';

/**
 * Retrieves all workspace shift records through the service layer.
 * @returns {Promise<object[]>} - List of workspace shifts.
 */
export const getWorkspaceShifts = async (): Promise<object[]> => {
  const shifts = await WorkspaceShiftService.getAll();
  return shifts;
};
