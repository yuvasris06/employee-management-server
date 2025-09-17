import { master_department } from '@models';
import { Department } from '@services';
import { Op } from 'sequelize';
import { NotFoundError , ConflictError} from '@helpers';

interface Payload {
  offset?: number;
  limit?: number;
  search?: string;
}

/**
 * Retrieves a list of master departments with pagination and search capabilities.
 *
 * @param {Payload} options - An object containing pagination and search options.
 *   - offset: The starting number of the page (default is 0).
 *   - limit: The number of items per page (default is 10).
 *   - search: The search query to filter the master departments (default is "").
 *
 * @returns {Promise<{page: master_department[], count: number, totalCount: number}>} - A promise that resolves to an object containing the list of master departments, the count of master departments in the page, and the total count of master departments.
 *
 * @throws {Error} Throws an error if there's an issue with constructing the query.
 */
export const getDepartments = async (
  options: Payload
): Promise<{
  page: master_department[];
  count: number;
  totalCount: number;
}> => {
  try {
    const { offset = 0, limit = 10, search = '' } = options;

    const { DepartmentResult, totalCount } = await Department.findAll({
      search,
      offset,
      limit,
    });

    return {
      page: DepartmentResult,
      count: DepartmentResult?.length,
      totalCount,
    };
  } catch (error: any) {
    console.error('Departments interactor error:', error.message, error);
    throw new Error(error.message);
  }
};


export const createDepartment = async (name: string, description: string) => {
  try {

  const existing = await master_department.findOne({
    where: {
      name: { [Op.iLike]: name },
      is_active: true,
    },
  });

    if (existing) {
      throw new Error('Department name already exists');
    }

    const newDepartment = await Department.create({ name, description });

    return newDepartment;
  } catch (error: any) {
    console.error('Departments interactor error:', error.message, error);
    throw new Error(error.message);
  }
};




export const updateDepartment = async (
  id: number,
  data: Partial<{ name: string; description: string }>
) => {
      
  if (data.name) data.name = data.name.trim();
  if (data.description) data.description = data.description.trim();

  const existing = await master_department.findOne({
    where: { id, is_active: true },
  });
  if(!existing) throw new NotFoundError('Department not found');

  if(data.name && existing.name && 
    data.name.toLowerCase() !== existing.name.toLowerCase()) {
    const duplicate = await master_department.findOne({
      where: {
        name: { [Op.iLike]: data.name.trim() },
        is_active: true,
        id: { [Op.ne]: id },
      },
    });
    if (duplicate) {
      throw new ConflictError('Department name already exists');
    }
  }

  const [affectedRows, updatedRows] = await master_department.update(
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
    throw new NotFoundError('Department not found or not updated');
  }
  const updated = updatedRows[0].toJSON();
  return {
    id: updated.id,
    name: updated.name,
    description: updated.description,
  };
};


export const deleteDepartment = async (id: number) => {
  const [affectedRows] = await master_department.update(
    { is_active: false, updated_at: new Date() },
    { where: { id, is_active: true } }
  );
  if (affectedRows === 0) throw new NotFoundError('Department not found');
};