import { ProjectTeamMemberService } from '@services';

interface GetTeamMembersPayload {
  workspaceId?: string;
  projectId?: string;
}

export const getProjectTeamMembers = async (payload?: GetTeamMembersPayload): Promise<object[]> => {
  const teamMembers = await ProjectTeamMemberService.getAll(
    payload?.workspaceId,
    payload?.projectId
  );
  return teamMembers;
};
