import { ProjectManagerService } from '@services';

interface GetProjectManagersPayload {
  workspaceId?: string;
  projectId?: string;
}

export const getProjectManagers = async (
  payload?: GetProjectManagersPayload
): Promise<object[]> => {
  const managers = await ProjectManagerService.getAll(payload?.workspaceId, payload?.projectId);
  return managers;
};
