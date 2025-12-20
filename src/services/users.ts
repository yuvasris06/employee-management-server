import { user, employee_information } from '@models';
import { Op } from 'sequelize';

/* ---------- Filter Options ---------- */
interface FindAllOptions {
  search?: string;
  offset: number;
  limit: number;
  sort?: string;
}

/**
 * A service class for managing users from auth.users.
 *
 * @class Users
 * @static
 * @throws {Error} Throws an error if there's an issue with constructing the query.
 */
class Users {
  /**
   * Retrieves a list of users from auth.users with pagination and search capabilities.
   *
   * @param {FindAllOptions} options - An object containing pagination and search options.
   *   - offset: The starting number of the page (default is 0).
   *   - limit: The number of items per page (default is 10).
   *   - search: The search query to filter the users (default is "").
   *   - sort: The sorting criteria for the users (default is "").
   *
   * @returns {Promise<{UserResult: user[]; totalCount: number}>} - A promise that resolves to an object containing the list of users and the total count of users.
   *
   * @throws {Error} Throws an error if there's an issue with constructing the query.
   */
  static async findAll(
    options: FindAllOptions
  ): Promise<{ UserResult: user[]; totalCount: number }> {
    try {
      const { search, offset, limit, sort } = options;

      // Base where clause - only active users
      const whereClause: any = {
        is_active: true,
      };

      // Sorting logic
      const orderClause: any =
        sort === 'desc'
          ? [['email_id', 'desc']]
          : sort === 'asc'
            ? [['email_id', 'asc']]
            : [['created_at', 'desc']];

      // Search conditions
      const searchConditions = buildSearchConditions(search);
      const andConditions: any[] = [];
      if (searchConditions.length > 0) {
        andConditions.push(...searchConditions);
      }

      // Include employee information to get name if available
      const includeConditions: any[] = [
        {
          model: employee_information,
          as: 'user_employee_informations',
          required: false,
          attributes: ['id', 'name', 'email'],
        },
      ];

      // Final query
      const { count, rows: UserResults } = await user.findAndCountAll({
        attributes: [
          'id',
          'email_id',
          'is_active',
          'created_at',
        ],
        include: includeConditions,
        order: orderClause,
        where: {
          ...whereClause,
          ...(andConditions.length > 0 && { [Op.and]: andConditions }),
        },
        limit,
        offset,
      });

      return {
        UserResult: UserResults.map(usr => usr.toJSON()),
        totalCount: count,
      };
    } catch (error: any) {
      console.error(null, 'Users service error', error);
      throw new Error(error.message);
    }
  }
}

/* ---------- Helper ---------- */
function buildSearchConditions(search?: string) {
  if (!search) return [];
  return [
    {
      [Op.or]: [
        { email_id: { [Op.iLike]: `%${search}%` } },
      ],
    },
  ];
}

export { Users };

