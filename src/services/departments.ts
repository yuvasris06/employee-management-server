import { master_department } from '@models';
import { Op } from 'sequelize';
import { NotFoundError } from '@helpers';

interface FindAllOptions {
  search: string;
  offset: number;
  limit: number;
}

/**
 * A class representing a database query to retrieve master department information.
 *
 * @class Department
 * @static
 * @throws {Error} Throws an error if there's an issue with constructing the query.
 */
class Department {
  /**
   * Retrieves a list of master departments based on the given search query.
   *
   * @param {FindAllOptions} options - An object containing the search query and pagination options.
   * @returns {Promise<{DepartmentResult: master_department[]; totalCount: number}>} - A promise that resolves to an object containing the list of master departments and the total count of master departments.
   * @throws {Error} Throws an error if there's an issue with constructing the query.
   */
  static async findAll(
    options: FindAllOptions
  ): Promise<{ DepartmentResult: master_department[]; totalCount: number }> {
    try {
      const { search, offset, limit } = options;

      const { count, rows: masterDepartments } = await master_department.findAndCountAll({
        attributes: ['id', 'name', 'description'],
        order: [['id', 'ASC']],
        where: search
          ? {
              [Op.and]: [{ name: { [Op.iLike]: `%${search}%` } }, { is_active: true }],
            }
          : { is_active: true },
        limit,
        offset,
      });

      return {
        DepartmentResult: masterDepartments ?? [],
        totalCount: count,
      };
    } catch (error: any) {
      console.error('Departments service error:', error.message, error);
      throw new Error(error.message);
    }
  }

  static async create(data: { name: string; description: string }): Promise<any> {
    try {
      const deptId: number | null = await master_department.max('id');
      const count = await master_department.count();

      const newDepartment = await master_department.create({
        id: deptId ? deptId + 1 : count + 1,
        name: data.name,
        description: data.description,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      });

      const result = newDepartment.toJSON();
      return {
        id: result.id,
        name: result.name,
        description: result.description,
      };
    } catch (error: any) {
      console.error('Departments service error:', error.message, error);
      throw new Error(error.message);
    }
  }

  static async update(
    id: number,
    data: Partial<{ name: string; description: string }>
  ): Promise<any> {
    const [affectedRows, updatedRows]: [number, master_department[]] =
      await master_department.update(
        {
          ...data,
          updated_at: new Date(),
        },
        {
          where: { id, is_active: true },
          returning: true,
        }
      );

    if (affectedRows === 0 || !updatedRows.length) {
      throw new Error('Department not found or no changes made');
    }

    const updated = updatedRows[0].toJSON();
    return {
      id: updated.id,
      name: updated.name,
      description: updated.description,
    };
  }

  static async softDelete(id: number): Promise<void> {
    const [affectedRows] = await master_department.update(
      { is_active: false, updated_at: new Date() },
      { where: { id, is_active: true } }
    );
    if (affectedRows === 0) {
      throw new NotFoundError('Department not found');
    }
  }
}

export { Department };
