import { workspace_shift } from '@models';
   

export class WorkspaceShiftService {
  static async getAll(): Promise<object[]> {
    try {
      const result = await workspace_shift.findAll({
        where: { is_deleted: false },
        order: [['created_at', 'ASC']],
      });
      return result;
    } catch (error: any) {
      console.error('WorkspaceShiftService error:', error.message, error);
      throw new Error('Failed to fetch workspace shifts');
    }
  }
}