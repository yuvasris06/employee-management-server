import { master_user_role } from '@models';


export class MasterUserRoleService {
  /**
   * Get all active roles
   */
  static async getAll(): Promise<object[]> {
    try {
      const roles = await master_user_role.findAll({
        where: { is_active: true },
        order: [['id', 'ASC']],
      });
      return roles;
    } catch (error: any) {
      console.error('MasterUserRoleService error:', error.message, error);
      throw new Error('Failed to fetch user roles');
    }
  }
}
