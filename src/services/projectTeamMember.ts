import { project_team_member, employee_information, project } from '@models';

class ProjectTeamMemberService {
  static async getAll(workspaceId?: string, projectId?: string): Promise<object[]> {
    try {
      const whereClause: any = {
        is_active: true,
        is_deleted: false,
      };

      if (projectId) {
        whereClause.project_id = projectId;
      }

      const result = await project_team_member.findAll({
        where: whereClause,
        attributes: ['id', 'project_id', 'employee_id', 'is_active', 'created_at'],
        include: [
          {
            model: employee_information,
            as: 'employee',
            attributes: ['id', 'name', 'email', 'employee_code'],
            where: workspaceId
              ? {
                  workspace_id: workspaceId,
                  is_deleted: false,
                }
              : {
                  is_deleted: false,
                },
            required: true,
          },
          {
            model: project,
            as: 'project',
            attributes: ['id', 'project_name'],
            required: false,
          },
        ],
        order: [['created_at', 'DESC']],
      });

      return result.map(item => {
        const json = item.toJSON() as any;
        return {
          id: json.id,
          project_id: json.project_id,
          project_name: json.project?.project_name || null,
          employee_id: json.employee_id,
          employee_name: json.employee?.name || null,
          employee_code: json.employee?.employee_code || null,
          employee_email: json.employee?.email || null,
          is_active: json.is_active,
          created_at: json.created_at,
        };
      });
    } catch (error: any) {
      console.error('ProjectTeamMemberService error:', error.message, error);
      throw new Error(error.message);
    }
  }
}

export { ProjectTeamMemberService };
