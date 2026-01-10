import { ProjectTeamHeadService } from '@services';

interface GetTeamHeadsPayload {
  workspaceId?: string;
  projectId?: string;
}

export const getProjectTeamHeads = async (payload?: GetTeamHeadsPayload): Promise<object[]> => {
  const teamHeads = await ProjectTeamHeadService.getAll(payload?.workspaceId, payload?.projectId);
  return teamHeads;
};
