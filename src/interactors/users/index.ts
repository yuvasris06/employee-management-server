import { Users } from '@services';

interface Payload {
  offset?: number;
  limit?: number;
  search?: string;
  sort?: string;
}

interface UserListItem {
  id: string;
  email: string;
  email_id: string;
  name?: string;
}

/**
 * Retrieves a list of users from auth.users with pagination and search capabilities.
 *
 * @param {Payload} options - An object containing pagination and search options.
 *   - offset: The starting number of the page (default is 0).
 *   - limit: The number of items per page (default is 10).
 *   - search: The search query to filter the users (default is "").
 *   - sort: The sorting criteria for the users (default is "").
 *
 * @returns {Promise<{page: UserListItem[], count: number, totalCount: number}>} - A promise that resolves to an object containing the list of users, the count of users in the page, and the total count of users.
 *
 * @throws {Error} Throws an error if there's an issue with constructing the query.
 */
export const getUsers = async (
  options: Payload
): Promise<{
  page: UserListItem[];
  count: number;
  totalCount: number;
}> => {
  try {
    const { offset = 0, limit = 10, search = '', sort } = options;

    const { UserResult, totalCount } = await Users.findAll({
      search,
      offset,
      limit,
      sort,
    });

    // Map users to the format expected by the frontend
    const updatedUserResult: UserListItem[] = UserResult.map((usr: any) => {
      // Get name from associated employee if available, otherwise use email
      const employeeName = usr?.user_employee_informations?.[0]?.name;
      const name = employeeName || usr.email_id || 'Unknown User';

      return {
        id: usr.id,
        email: usr.email_id || '',
        email_id: usr.email_id || '',
        name: name,
      };
    });

    return {
      page: updatedUserResult,
      count: updatedUserResult?.length,
      totalCount,
    };
  } catch (error: any) {
    console.error('Users interactor error:', error);
    throw new Error(error.message || 'Failed to fetch users');
  }
};

