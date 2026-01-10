import { employee_information } from '@models';

/**
 * Service for fetching basic employee information (name, profile pic) by workspace
 */
class EmployeeBasicInfoService {
  /**
   * Get all active employees' basic info (name, profile_pic) for a workspace
   * @param workspaceId - The workspace ID to filter by
   * @returns Promise with array of employee basic info
   */
  static async findByWorkspace(workspaceId: string): Promise<any[]> {
    try {
      const employees = await employee_information.findAll({
        where: {
          workspace_id: workspaceId,
          is_active: true,
          is_deleted: false,
        },
        attributes: ['id', 'name', 'profile_pic', 'employee_code', 'email'],
        order: [['name', 'ASC']],
      });

      return employees.map(emp => {
        const json = emp.toJSON();
        return {
          id: json.id,
          name: json.name || null,
          profile_pic: json.profile_pic || null,
          employee_code: json.employee_code || null,
          email: json.email || null,
        };
      });
    } catch (error: any) {
      console.error('[EmployeeBasicInfoService.findByWorkspace] Error:', error);
      throw error;
    }
  }
}

export { EmployeeBasicInfoService };
export default EmployeeBasicInfoService;
