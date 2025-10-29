import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { AppError } from '@helpers';
import { constants } from '@config';
import { employee_information } from '@models';
import { Employees } from '@services';

interface Payload {
  offset?: number;
  limit?: number;
  search?: string;
  sort?: string;
  filter?: Filter;
}
interface Filter {
  departments?: number[];
  designations?: number[];
  roles?: number[];
}

interface CreateEmployeePayload {
  personal: {
    name: string;
    email: string;
    mobileNumber: string;
    address?: string;
    dob?: string;
  };
  work: {
    workspaceId: string;
    departmentId: number;
    designationId: number;
    shiftId: string;
    joiningDate: string;
    roleId: number;
  };
  salary: {
    baseSalary: number;
    bankName: string;
    branchName: string;
    accountNumber: number;
    ifscCode: string;
  };
  allowances: {
    allowanceName: string;
    allowanceAmount: number;
    allowanceDescription?: string;
  }[];
  documents: {
    metaData: object;
    documentUrl: string;
  }[];
  password: string;
  createdBy: string;
}

/**
 * Retrieves a list of employees with pagination and search capabilities.
 *
 * @param {Payload} options - An object containing pagination and search options.
 *   - offset: The starting number of the page (default is 0).
 *   - limit: The number of items per page (default is 10).
 *   - search: The search query to filter the employees (default is "").
 *   - sort: The sorting criteria for the employees (default is "".
 *   - filter: An object containing the filtering criteria for the employees (default is {}).
 *
 * @returns {Promise<{page: employee_information[], count: number, totalCount: number}>} - A promise that resolves to an object containing the list of employees, the count of employees in the page, and the total count of employees.
 *
 * @throws {Error} Throws an error if there's an issue with constructing the query.
 */
export const getEmployees = async (
  options: Payload
): Promise<{
  page: employee_information[];
  count: number;
  totalCount: number;
}> => {
  try {
    const { offset = 0, limit = 10, search = '', sort, filter } = options;

    const { EmployeeResult, totalCount } = await Employees.findAll({
      search,
      offset,
      limit,
      sort,
      filter,
    });

    const updatedEmployeeResult = EmployeeResult.map((employee: any) => {
      return {
        ...employee,
        department: employee?.employee_work_details[0]?.department_master_department ?? {},
        designation: employee?.employee_work_details[0]?.designation_master_designation ?? {},
        joiningDate: employee?.employee_work_details[0]?.joining_date,
        workEmail: employee?.employee_work_details[0]?.work_email,
      };
    });

    return {
      page: updatedEmployeeResult,
      count: updatedEmployeeResult?.length,
      totalCount,
    };
  } catch (error: any) {
    console.error('Departments interactor error:', error.message, error);
    throw new Error(error.message);
  }
};

/**
 * Creates a new employee.
 *
 * @param {CreateEmployeePayload} payload - An object containing the employee creation data.
 *   - personal: An object containing the employee's personal information.
 *   - work: An object containing the employee's work information.
 *   - salary: An object containing the employee's salary information.
 *   - allowances: An array of objects containing the employee's allowance information.
 *   - documents: An array of objects containing the employee's document information.
 *   - createdBy: The ID of the user who created the employee.
 *
 * @returns {Promise<{employeeId: string, email: string, workspaceId: string, message: string}>} - A promise that resolves to an object containing the created employee's ID, email, workspace ID, and a success message.
 *
 * @throws {AppError} Throws an error if there's an issue with creating the employee.
 */
export const createEmployee = async (payload: CreateEmployeePayload) => {
  const transaction = await sequelize.transaction();

  try {
    const employeeId = uuidv4();
    const userId = uuidv4();

    // Step 1: Create User (Password Setup)
    const passwordHash = bcrypt.hashSync(
      payload.password,
      constants.SECURITY_CONSTANTS.BCRYPT_ROUNDS
    );

    await Employees.createUser(
      {
        id: userId,
        email: payload.personal.email,
        passwordHash,
        roleId: payload.work.roleId,
        createdBy: payload.createdBy,
      },
      transaction
    );

    // Step 2: Create Employee Info
    await Employees.createEmployeeInformation(
      {
        id: employeeId,
        userId,
        name: payload.personal.name,
        email: payload.personal.email,
        mobile_number: payload.personal.mobileNumber,
        address: payload.personal.address,
        dob: payload.personal.dob,
        workspaceId: payload.work.workspaceId,
        createdBy: payload.createdBy,
      },
      transaction
    );

    // Step 3: Work Info
    await Employees.createEmployeeWorkDetail(
      {
        id: uuidv4(),
        employeeId,
        workspaceId: payload.work.workspaceId,
        departmentId: payload.work.departmentId,
        designationId: payload.work.designationId,
        shiftId: payload.work.shiftId,
        joiningDate: payload.work.joiningDate,
        createdBy: payload.createdBy,
      },
      transaction
    );

    // Step 4: Salary Details
    await Employees.createSalaryDetail(
      {
        id: uuidv4(),
        employeeId,
        baseSalary: payload.salary.baseSalary,
        createdBy: payload.createdBy,
      },
      transaction
    );

    // Step 5: Bank Details
    await Employees.createBankDetail(
      {
        id: uuidv4(),
        employeeId,
        bankName: payload.salary.bankName,
        branchName: payload.salary.branchName,
        accountNumber: payload.salary.accountNumber,
        ifscCode: payload.salary.ifscCode,
        createdBy: payload.createdBy,

      },
      transaction
    );

    // Step 6: Allowances
    if (payload.allowances.length > 0) {
      for (const allowance of payload.allowances) {
        await Employees.createEmployeeAllowance(
          {
            id: uuidv4(),
            employeeId,
            allowanceName: allowance.allowanceName,
            allowanceAmount: allowance.allowanceAmount,
            allowanceDescription: allowance.allowanceDescription,
            createdBy: payload.createdBy,
          },
          transaction
        );
      }
    }
    // Step 7: Documents
    if (payload.documents.length > 0) {
      for (const doc of payload.documents) {
        await Employees.createDocument(
          {
            id: uuidv4(),
            employeeId,
            metaData: doc.metaData,
            documentUrl: doc.documentUrl,
            createdBy: payload.createdBy,
          },
          transaction
        );
      }
    }

    await transaction.commit();

    return {
      employeeId,
      email: payload.personal.email,
      workspaceId: payload.work.workspaceId,
      message: 'Employee created successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    console.error('Employee creation failed:', error);
    throw new AppError(500, 'Employee creation failed', 'EMPLOYEE_CREATE_FAILURE');
  }
};
