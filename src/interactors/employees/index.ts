import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcrypt';
import { AppError } from '@helpers';
import { constants } from '@config';
import { Auth, Employees } from '@services';
import { Employee, EmployeeListItem } from '@types';

interface Payload {
  offset?: number;
  limit?: number;
  search?: string;
  sort?: string;
  filter?: Filter;
  workspaceId: string;
}
interface Filter {
  departments?: number[];
  designations?: number[];
  roles?: number[];
}

interface CreateEmployeePayload {
  personal: {
    employeeCode?: string;
    mobileNumber?: string;
    profilePic?: string;
    emergencyNumber?: string;
    name: string;
    email: string;
    nationality?: string;
    bloodGroup?: string;
    maritalStatus?: string;
    gender?: number;
    religion?: string;
    address?: string;
    dob?: string;
    updatedBy: string;
  };
  work: {
    departmentId: number;
    designationId: number;
    shiftId: string;
    joiningDate: string;
    workType?: string;
    workLocation?: string;
    roleId: number;
    updatedBy: string;
  };
  address: {
    permanentAddress: string;
    currentAddress: string;
    pinCode: number;
    updatedBy: string;
  };
  salary: {
    baseSalary: number;
    paymentCycle?: string;
    probationPeriod?: string;
    hra?: number;
    bankName: string;
    branchName: string;
    accountNumber: string;
    ifscCode: string;
    updatedBy: string;
  };
  allowances: {
    allowanceName: string;
    allowanceAmount: number;
    allowanceDescription?: string;
    updatedBy: string;
  }[];
  documents: {
    metaData: object;
    documentUrl: string;
    updatedBy: string;
  }[];
  password: string;
  createdBy: string;
  workspaceId: string;
}

interface GetEmployeeByIdPayload {
  id: string;
}

interface UpdateEmployeePayload {
  personal: {
    employeeCode?: string;
    mobileNumber?: string;
    profilePic?: string;
    emergencyNumber?: string;
    name: string;
    email: string;
    nationality?: string;
    bloodGroup?: string;
    maritalStatus?: string;
    gender?: number;
    religion?: string;
    address?: string;
    dob?: string;
    updated_by: string;
  };
  work: {
    departmentId: number;
    designationId: number;
    shiftId: string;
    joiningDate: string;
    workType?: string;
    workLocation?: string;
    roleId: number;
    updated_by: string;
  };
  address: {
    permanentAddress: string;
    currentAddress: string;
    pinCode: number;
    updated_by: string;
  };
  salary: {
    baseSalary: number;
    paymentCycle?: string;
    probationPeriod?: string;
    hra?: number;
    bankName: string;
    branchName: string;
    accountNumber: string;
    ifscCode: string;
    updated_by: string;
  };
  allowances: {
    allowanceName: string;
    allowanceAmount: number;
    allowanceDescription?: string;
    updated_by: string;
  }[];
  documents: {
    metaData: object;
    documentUrl: string;
    updated_by: string;
  }[];
  password: string;
  createdBy: string;
  workspaceId: string;
  updated_by: string;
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
  page: EmployeeListItem[];
  count: number;
  totalCount: number;
}> => {
  try {
    const { offset = 0, limit = 10, search = '', sort, filter, workspaceId } = options;

    const { EmployeeResult, totalCount } = await Employees.findAll({
      search,
      offset,
      limit,
      sort,
      filter,
      workspaceId,
    });

    const updatedEmployeeResult: EmployeeListItem[] = (EmployeeResult as Employee[]).map(
      employee => ({
        ...employee,
        employeeCode: employee.employee_code,
        name: employee.name ?? '',
        userId: (employee as any).user_id, // Include user_id for asset assignment dropdowns
        user_id: (employee as any).user_id, // Also include as user_id for compatibility
        department: employee?.employee_work_details?.[0]?.department_master_department ?? {},
        designation: employee?.employee_work_details?.[0]?.designation_master_designation ?? {},
        joiningDate: employee?.employee_work_details?.[0]?.joining_date,
        workEmail: employee?.email,
        workLocation: employee?.employee_work_details?.[0]?.work_location,
      })
    );

    return {
      page: updatedEmployeeResult,
      count: updatedEmployeeResult?.length,
      totalCount,
    };
  } catch (error: any) {
    console.error('Employees interactor error:', error.message, error);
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
  await validateUniqueFields(payload);
  const transaction = await sequelize.transaction();

  try {
    const employeeId = uuidv4();
    const userId = uuidv4();

    // Step 1: Create User (Password Setup)
    const passwordHash = bcrypt.hashSync(
      payload.password,
      constants.SECURITY_CONSTANTS.BCRYPT_ROUNDS
    );

    await Auth.createUser(
      {
        id: userId,
        emailId: payload.personal.email,
        passwordHash,
        role: payload.work.roleId,
        status: constants.USER_STATUS.ACTIVE,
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
        dob: payload.personal.dob,
        workspaceId: payload.workspaceId,
        profile_pic: payload.personal.profilePic,
        emergency_number: payload.personal.emergencyNumber,
        employee_code: payload.personal.employeeCode,
        nationality: payload.personal.nationality,
        blood_group: payload.personal.bloodGroup,
        marital_status: payload.personal.maritalStatus,
        gender: payload.personal.gender,
        religion: payload.personal.religion,
        createdBy: payload.createdBy,
        updatedBy: payload.personal.updatedBy,
      },
      transaction
    );

    // Step 3: Work Info
    await Employees.createEmployeeWorkDetail(
      {
        id: uuidv4(),
        employeeId,
        departmentId: payload.work.departmentId,
        designationId: payload.work.designationId,
        shiftId: payload.work.shiftId,
        joiningDate: payload.work.joiningDate,
        workType: payload.work.workType,
        workLocation: payload.work.workLocation,
        createdBy: payload.createdBy,
        updatedBy: payload.work.updatedBy,
      },
      transaction
    );

    // Step 3.1: Address Info
    await Employees.createEmployeeAddress(
      {
        id: uuidv4(),
        employeeId,
        permanentAddress: payload.address.permanentAddress,
        currentAddress: payload.address.currentAddress,
        pinCode: payload.address.pinCode,
        createdBy: payload.createdBy,
        updatedBy: payload.address.updatedBy,
      },
      transaction
    );

    // Step 4: Salary Details
    await Employees.createSalaryDetail(
      {
        id: uuidv4(),
        employeeId,
        paymentCycle: payload.salary.paymentCycle,
        probationPeriod: payload.salary.probationPeriod,
        hra: payload.salary.hra,
        baseSalary: payload.salary.baseSalary,
        createdBy: payload.createdBy,
        updatedBy: payload.salary.updatedBy,
      },
      transaction
    );

    // Step rollback in case of error
    await Employees.createEmployeeRoleMapping(
      {
        id: uuidv4(),
        employeeId,
        roleId: payload.work.roleId,
        createdBy: payload.createdBy,
        updatedBy: payload.work.updatedBy,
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
        updatedBy: payload.salary.updatedBy,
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
            updatedBy: allowance.updatedBy,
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
            updatedBy: doc.updatedBy,
          },
          transaction
        );
      }
    }

    await transaction.commit();
    return {
      employeeId,
      email: payload.personal.email,
      workspaceId: payload.workspaceId,
      message: 'Employee created successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
    console.error('Employee creation failed:', error);
    throw mapEmployeeCreationError(error);
  }
};

const mapEmployeeCreationError = (error: any): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  const errorName = error?.name ?? '';
  const normalizePath = (value?: string) => value?.toLowerCase() ?? '';
  const constraintPath =
    normalizePath(error?.errors?.[0]?.path) ||
    normalizePath(error?.errors?.[0]?.message) ||
    normalizePath(error?.index);

  if (errorName === 'SequelizeUniqueConstraintError') {
    if (constraintPath.includes('employee_code')) {
      return new AppError(409, 'Employee code must be unique', 'EMPLOYEE_CODE_EXISTS');
    }
    if (constraintPath.includes('mobile') || constraintPath.includes('phone')) {
      return new AppError(409, 'Mobile number already exists', 'EMPLOYEE_MOBILE_EXISTS');
    }
    if (constraintPath.includes('email')) {
      return new AppError(409, 'Email address already exists', 'EMPLOYEE_EMAIL_EXISTS');
    }
    if (constraintPath.includes('account_number')) {
      return new AppError(409, 'Bank account number already exists', 'EMPLOYEE_ACCOUNT_EXISTS');
    }
    return new AppError(409, 'Duplicate value detected', 'EMPLOYEE_DUPLICATE');
  }

  if (errorName === 'SequelizeForeignKeyConstraintError') {
    if (constraintPath.includes('department')) {
      return new AppError(400, 'Selected department is invalid or inactive', 'INVALID_DEPARTMENT');
    }
    if (constraintPath.includes('designation')) {
      return new AppError(
        400,
        'Selected designation is invalid or inactive',
        'INVALID_DESIGNATION'
      );
    }
    if (constraintPath.includes('shift')) {
      return new AppError(400, 'Selected shift is invalid or inactive', 'INVALID_SHIFT');
    }
    if (constraintPath.includes('role')) {
      return new AppError(400, 'Selected role is invalid or inactive', 'INVALID_ROLE');
    }
    return new AppError(400, 'One or more references are invalid', 'INVALID_REFERENCE');
  }

  if (errorName === 'SequelizeValidationError') {
    const validationMessage =
      error?.errors?.map((err: any) => err.message).join(', ') || 'Validation failed';
    return new AppError(400, validationMessage, 'VALIDATION_ERROR');
  }

  return new AppError(500, error?.message || 'Employee creation failed', 'EMPLOYEE_CREATE_FAILURE');
};

const validateUniqueFields = async (payload: CreateEmployeePayload) => {
  const {
    personal: { email, mobileNumber, employeeCode },
    salary: { accountNumber },
  } = payload;

  if (employeeCode) {
    const exists = await Employees.findByEmployeeCode(employeeCode);
    if (exists) {
      throw new AppError(409, 'Employee code must be unique', 'EMPLOYEE_CODE_EXISTS');
    }
  }
  if (mobileNumber) {
    const exists = await Employees.findByMobile(mobileNumber);
    if (exists) {
      throw new AppError(409, 'Mobile number already exists', 'EMPLOYEE_MOBILE_EXISTS');
    }
  }
  if (email) {
    const exists = await Employees.findByEmail(email);
    if (exists) {
      throw new AppError(409, 'Email address already exists', 'EMPLOYEE_EMAIL_EXISTS');
    }
  }
  if (accountNumber) {
    const exists = await Employees.findByAccountNumber(accountNumber);
    if (exists) {
      throw new AppError(409, 'Bank account number already exists', 'EMPLOYEE_ACCOUNT_EXISTS');
    }
  }
};

export const getEmployeeById = async (
  payload: GetEmployeeByIdPayload & { workspaceId: string }
) => {
  try {
    const { id } = payload;

    const employee = await Employees.findById(id, payload.workspaceId);

    if (!employee) {
      throw new AppError(404, 'Employee not found', 'EMPLOYEE_NOT_FOUND');
    }

    let workInfo = employee?.employee_work_details[0] || {};
    workInfo = {
      ...workInfo,
      workEmail: employee?.email,
      workLocation: workInfo?.work_location,
      role: employee?.employee_role_mappings[0]?.role || {},
      department: workInfo?.department_master_department || {},
      designation: workInfo?.designation_master_designation || {},
      shift: workInfo?.shift_workspace_shift || {},
    };

    const formattedEmployee = {
      id: employee.id,
      employeeCode: employee.employee_code,
      name: employee.name,
      mobileNumber: employee.mobile_number,
      emergencyNumber: employee.emergency_number,
      nationality: employee.nationality,
      bloodGroup: employee.blood_group,
      maritalStatus: employee.marital_status,
      gender: employee.gender_master_gender,
      religion: employee.religion,
      dateOfBirth: employee.date_of_birth,
      profilePic: employee.profile_pic,
      workInfo,
      salaryInfo: employee?.employee_salary_informations[0] || {},
      allowances: employee?.employee_allowances || [],
      bankDetails: employee?.employee_bank_details[0] || {},
      documents: employee?.employee_documents || [],
      addressInfo: employee?.employee_addresses[0] || {},
    };

    return formattedEmployee;
  } catch (error: any) {
    console.error('Error in getEmployeeById interactor:', error.message);
    throw new AppError(500, error.message, 'EMPLOYEE_VIEW_FAILED');
  }
};

export const editEmployeeById = async (id: string, payload: UpdateEmployeePayload) => {
  const transaction = await sequelize.transaction();

  try {
    const employee = await Employees.findById(id, payload.workspaceId);
    if (!employee) {
      throw new AppError(404, 'Employee not found', 'EMPLOYEE_NOT_FOUND');
    }

    // ✅ 1. Update personal information
    if (payload.personal) {
      await Employees.updateEmployeeInformation(
        id,
        {
          id: employee.id,
          userId: employee.user_id,
          name: payload.personal.name,
          email: payload.personal.email,
          mobile_number: payload.personal.mobileNumber,
          dob: payload.personal.dob,
          workspaceId: payload.workspaceId,
          profile_pic: payload.personal.profilePic,
          emergency_number: payload.personal.emergencyNumber,
          employee_code: payload.personal.employeeCode,
          nationality: payload.personal.nationality,
          blood_group: payload.personal.bloodGroup,
          marital_status: payload.personal.maritalStatus,
          gender: payload.personal.gender,
          religion: payload.personal.religion,
          updatedBy: payload.personal.updated_by,
        },
        transaction
      );
    }

    // ✅ 2. Update work details
    if (payload.work) {
      await Employees.updateEmployeeWorkDetail(
        id,
        {
          departmentId: payload.work.departmentId,
          designationId: payload.work.designationId,
          shiftId: payload.work.shiftId,
          joiningDate: payload.work.joiningDate,
          workType: payload.work.workType,
          workLocation: payload.work.workLocation,
          updatedBy: payload.work.updated_by,
        },

        transaction
      );
    }

    // ✅ 3. Update address
    if (payload.address) {
      await Employees.updateEmployeeAddress(
        id,
        {
          permanentAddress: payload.address.permanentAddress,
          currentAddress: payload.address.currentAddress,
          pinCode: payload.address.pinCode,
          updatedBy: payload.address.updated_by,
        },
        transaction
      );
    }

    // ✅ 4. Update salary & bank
    if (payload.salary) {
      await Employees.updateSalaryDetail(
        id,
        {
          baseSalary: payload.salary.baseSalary,
          paymentCycle: payload.salary.paymentCycle,
          probationPeriod: payload.salary.probationPeriod,
          hra: payload.salary.hra,
          updatedBy: payload.salary.updated_by,
        },
        transaction
      );

      await Employees.updateBankDetail(
        id,
        {
          bankName: payload.salary.bankName,
          branchName: payload.salary.branchName,
          accountNumber: payload.salary.accountNumber,
          ifscCode: payload.salary.ifscCode,
          updatedBy: payload.salary.updated_by,
        },
        transaction
      );
    }

    // ✅ 5. Update allowances — simplest way: delete old + reinsert
    if (payload.allowances) {
      await Employees.deleteAllowances(id, transaction);
      if (payload.allowances.length > 0) {
        for (const allowance of payload.allowances) {
          await Employees.createEmployeeAllowance(
            {
              id: uuidv4(),
              employeeId: id,
              allowanceName: allowance.allowanceName,
              allowanceAmount: allowance.allowanceAmount,
              allowanceDescription: allowance.allowanceDescription,
              createdBy: payload.createdBy,
              updatedBy: allowance.updated_by,
            },
            transaction
          );
        }
      }
    }

    // ✅ 6. Update documents — delete old + reinsert
    if (payload.documents) {
      await Employees.deleteDocuments(id, transaction);
      if (payload.documents.length > 0) {
        for (const doc of payload.documents) {
          await Employees.createDocument(
            {
              id: uuidv4(),
              employeeId: id,
              metaData: doc.metaData,
              documentUrl: doc.documentUrl,
              createdBy: payload.createdBy,
              updatedBy: doc.updated_by,
            },
            transaction
          );
        }
      }
    }

    await transaction.commit();
    return { employeeId: id, message: 'Employee updated successfully' };
  } catch (error: any) {
    await transaction.rollback();
    console.error('Employee update failed:', error);
    throw new AppError(500, 'Employee update failed', 'EMPLOYEE_UPDATE_FAILURE');
  }
};

export const deleteEmployeeById = async (
  id: string,
  payload: { workspaceId: string; deleted_by: string }
) => {
  const transaction = await sequelize.transaction();
  try {
    const { workspaceId, deleted_by } = payload;

    const employee = await Employees.findById(id, workspaceId);

    if (!employee) {
      await transaction.rollback();
      throw new AppError(404, 'Employee not found', 'EMPLOYEE_NOT_FOUND');
    }
    
    // Soft delete employee and all related records in a transaction
    await Employees.softDeleteEmployee(id, deleted_by, transaction);
    
    await transaction.commit();
    return { employeeId: id, message: 'Employee soft deleted successfully' };
  } catch (error: any) {
    await transaction.rollback();
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(500, 'Employee soft delete failed', 'EMPLOYEE_DELETE_FAILURE');
  }
};
