import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { employee_information, employee_informationId } from './employee_information';
import type { master_department, master_departmentId } from './master_department';
import type { master_designation, master_designationId } from './master_designation';
import type { user, userId } from './user';
import type { workspace_shift, workspace_shiftId } from './workspace_shift';

export interface employee_work_detailAttributes {
  id: string;
  emp_id?: string;
  department?: number;
  designation?: number;
  shift?: string;
  role?: string;
  work_location?: string;
  joining_date?: string;
  work_type?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type employee_work_detailPk = 'id';
export type employee_work_detailId = employee_work_detail[employee_work_detailPk];
export type employee_work_detailOptionalAttributes =
  | 'emp_id'
  | 'department'
  | 'designation'
  | 'shift'
  | 'role'
  | 'work_location'
  | 'joining_date'
  | 'work_type'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type employee_work_detailCreationAttributes = Optional<
  employee_work_detailAttributes,
  employee_work_detailOptionalAttributes
>;

export class employee_work_detail
  extends Model<employee_work_detailAttributes, employee_work_detailCreationAttributes>
  implements employee_work_detailAttributes
{
  id!: string;
  emp_id?: string;
  department?: number;
  designation?: number;
  shift?: string;
  role?: string;
  work_location?: string;
  joining_date?: string;
  work_type?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // employee_work_detail belongsTo employee_information via emp_id
  emp!: employee_information;
  getEmp!: Sequelize.BelongsToGetAssociationMixin<employee_information>;
  setEmp!: Sequelize.BelongsToSetAssociationMixin<employee_information, employee_informationId>;
  createEmp!: Sequelize.BelongsToCreateAssociationMixin<employee_information>;
  // employee_work_detail belongsTo master_department via department
  department_master_department!: master_department;
  getDepartment_master_department!: Sequelize.BelongsToGetAssociationMixin<master_department>;
  setDepartment_master_department!: Sequelize.BelongsToSetAssociationMixin<
    master_department,
    master_departmentId
  >;
  createDepartment_master_department!: Sequelize.BelongsToCreateAssociationMixin<master_department>;
  // employee_work_detail belongsTo master_designation via designation
  designation_master_designation!: master_designation;
  getDesignation_master_designation!: Sequelize.BelongsToGetAssociationMixin<master_designation>;
  setDesignation_master_designation!: Sequelize.BelongsToSetAssociationMixin<
    master_designation,
    master_designationId
  >;
  createDesignation_master_designation!: Sequelize.BelongsToCreateAssociationMixin<master_designation>;
  // employee_work_detail belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_work_detail belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_work_detail belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // employee_work_detail belongsTo workspace_shift via shift
  shift_workspace_shift!: workspace_shift;
  getShift_workspace_shift!: Sequelize.BelongsToGetAssociationMixin<workspace_shift>;
  setShift_workspace_shift!: Sequelize.BelongsToSetAssociationMixin<
    workspace_shift,
    workspace_shiftId
  >;
  createShift_workspace_shift!: Sequelize.BelongsToCreateAssociationMixin<workspace_shift>;

  static initModel(sequelize: Sequelize.Sequelize): typeof employee_work_detail {
    return employee_work_detail.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        emp_id: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'employee_informations',
            key: 'id',
          },
        },
        department: {
          type: DataTypes.INTEGER,
          allowNull: true,
          references: {
            model: 'master_departments',
            key: 'id',
          },
        },
        designation: {
          type: DataTypes.INTEGER,
          allowNull: true,
          references: {
            model: 'master_designations',
            key: 'id',
          },
        },
        shift: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'workspace_shifts',
            key: 'id',
          },
        },
        role: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        work_location: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        joining_date: {
          type: DataTypes.DATEONLY,
          allowNull: true,
        },
        work_type: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: true,
        },
        is_deleted: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        created_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        updated_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        deleted_by: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'users',
            key: 'id',
          },
        },
        deleted_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        sequelize,
        tableName: 'employee_work_details',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'employee_work_details_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
