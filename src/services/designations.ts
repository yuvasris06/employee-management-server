import { master_designation } from '@models';
import { Op } from 'sequelize';
import { NotFoundError } from '@helpers';

interface FindAllOptions {
  search: string;
  offset: number;
  limit: number;
}

/**
 * A class representing a service for managing master designations.
 *
 * @class Designation
 * @static
 * @throws {Error} Throws an error if there's an issue with constructing the query.
 */
class Designation {
  /**
   * Retrieves a list of master designations based on the given search query and pagination options.
   *
   * @param {FindAllOptions} options - An object containing the search query and pagination options.
   * @returns {Promise<{DesignationResult: master_designation[]; totalCount: number}>} - A promise that resolves to an object containing the list of master designations and the total count of master designations.
   * @throws {Error} Throws an error if there's an issue with constructing the query.
   */
  static async findAll(
    options: FindAllOptions
  ): Promise<{ DesignationResult: master_designation[]; totalCount: number }> {
    try {
      const { search, offset, limit } = options;

      const { count, rows: masterDesignations } = await master_designation.findAndCountAll({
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
        DesignationResult: masterDesignations ?? [],
        totalCount: count,
      };
    } catch (error: any) {
      console.error('Designations service error:', error.message, error);
      throw new Error(error.message);
    }
  }

  /*************  ✨ Windsurf Command ⭐  *************/
  /**
   * Creates a new master designation.
   *
   * @param {object} data - The data to be used for creating the new master designation.
   *   - name: The name of the master designation.
   *   - description: The description of the master designation.
   *
   * @returns {Promise<{id: number; name: string; description: string}>} - A promise that resolves to the created master designation.
   *
   * @throws {Error} Throws an error if there's an issue with constructing the query.
   */
  /*******  d1eaf406-c233-445e-afe3-8500c14d85f0  *******/
  static async create(data: { name: string; description: string }): Promise<any> {
    try {
      const deptId: number | null = await master_designation.max('id');
      const count = await master_designation.count();

      const newDesignation = await master_designation.create({
        id: deptId ? deptId + 1 : count + 1,
        name: data.name,
        description: data.description,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      });

      const result = newDesignation.toJSON();
      return {
        id: result.id,
        name: result.name,
        description: result.description,
      };
    } catch (error: any) {
      console.error('Designations service error:', error.message, error);
      throw new Error(error.message);
    }
  }

  /*************  ✨ Windsurf Command ⭐  *************/
  /**
   * Updates an existing master designation.
   *
   * @param {number} id - The id of the master designation to update.
   * @param {Partial<{ name: string; description: string }>} data - The update data.
   *
   * @returns {Promise<{ id: number; name: string; description: string }>} - A promise that resolves to the updated master designation.
   *
   * @throws {Error} Throws an error if the designation does not exist or no changes were made.
   */
  /*******  5c34c6f2-e8e8-4bc0-aa06-f65f68bd93fe  *******/
  static async update(
    id: number,
    data: Partial<{ name: string; description: string }>
  ): Promise<any> {
    const [affectedRows, updatedRows]: [number, master_designation[]] =
      await master_designation.update(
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
      throw new Error('Designation not found or no changes made');
    }

    const updated = updatedRows[0].toJSON();
    return {
      id: updated.id,
      name: updated.name,
      description: updated.description,
    };
  }

  static async softDelete(id: number): Promise<void> {
    const [affectedRows] = await master_designation.update(
      { is_active: false, updated_at: new Date() },
      { where: { id, is_active: true } }
    );
    if (affectedRows === 0) {
      throw new NotFoundError('Designation not found');
    }
  }
}

export { Designation };
