import { master_designation as designation, master_designation } from '@models';
import { Designation } from '@services';
import { NotFoundError, ConflictError} from '@helpers';
import { Op } from 'sequelize';

interface Payload {
  offset?: number;
  limit?: number;
  search?: string;
}

/**
 * Retrieves a list of designations with pagination and search capabilities.
 *
 * @param {Payload} options - An object containing pagination and search options.
 *   - offset: The starting number of the page (default is 0).
 *   - limit: The number of items per page (default is 10).
 *   - search: The search query to filter the designations (default is "").
 *
 * @returns {Promise<{page: designation[], count: number, totalCount: number}>} - A promise that resolves to an object containing the list of designations, the count of designations in the page, and the total count of designations.
 *
 * @throws {Error} Throws an error if there's an issue with constructing the query.
 */
export const getDesignations = async (
  options: Payload
): Promise<{ page: designation[]; count: number; totalCount: number }> => {
  try {
    const { offset = 0, limit = 10, search = '' } = options;

    const { DesignationResult, totalCount } = await Designation.findAll({
      search,
      offset,
      limit,
    });

    return {
      page: DesignationResult,
      count: DesignationResult?.length,
      totalCount,
    };
  } catch (error: any) {
    console.error('Designations interactor error:', error.message, error);
    throw new Error(error.message);
  }
};


export const createDesignation = async (name: string, description: string) => {
  try {

  const existing = await master_designation.findOne({
    where: {
      name: { [Op.iLike]: name },
      is_active: true,
    },
  });

    if (existing) {
      throw new Error('Designation name already exists');
    }

    const newDesignation = await Designation.create({ name, description });

    return newDesignation;
  } catch (error: any) {
    console.error('Designations interactor error:', error.message, error);
    throw new Error(error.message);
  }
};





export const updateDesignation = async (
  id: number,
  data: Partial<{ name: string; description: string }>
) => {
      
  if (data.name) data.name = data.name.trim();
  if (data.description) data.description = data.description.trim();

  const existing = await master_designation.findOne({
    where: { id, is_active: true },
  });
  if(!existing) throw new NotFoundError('Designation not found');

  if(data.name && existing.name && 
    data.name.toLowerCase() !== existing.name.toLowerCase()) {
    const duplicate = await master_designation.findOne({
      where: {
        name: { [Op.iLike]: data.name.trim() },
        is_active: true,
        id: { [Op.ne]: id },
      },
    });
    if (duplicate) {
      throw new ConflictError('Designation name already exists');
    }
  }

  const [affectedRows, updatedRows] = await master_designation.update(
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
    throw new NotFoundError('Designation not found or not updated');
  }
  const updated = updatedRows[0].toJSON();
  return {
    id: updated.id,
    name: updated.name,
    description: updated.description,
  };
};


/**
 * Soft deletes a designation by ID. Marks the designation as inactive and updates the updated_at timestamp.
 *
 * @param {number} id - The ID of the designation to be deleted.
 *
 * @returns {Promise<void>} - A promise that resolves when the designation is deleted.
 *
 * @throws {NotFoundError} - Throws an error if the designation does not exist.
 */
export const deleteDesignation = async (id: number) => {
  const [affectedRows] = await master_designation.update(
    { is_active: false, updated_at: new Date() },
    { where: { id, is_active: true } }
  );
  if (affectedRows === 0) throw new NotFoundError('Designation not found');
};