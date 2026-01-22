import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { employee_work_detail, employee_work_detailId } from './employee_work_detail';
import type { workspace_designation, workspace_designationId } from './workspace_designation';

export interface master_designationAttributes {
  id: number;
  name?: string;
  description?: string;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;
  hierarchy_level?: number;
}

export type master_designationPk = 'id';
export type master_designationId = master_designation[master_designationPk];
export type master_designationOptionalAttributes =
  | 'name'
  | 'description'
  | 'is_active'
  | 'created_at'
  | 'updated_at'
  | 'hierarchy_level';
export type master_designationCreationAttributes = Optional<
  master_designationAttributes,
  master_designationOptionalAttributes
>;

export class master_designation
  extends Model<master_designationAttributes, master_designationCreationAttributes>
  implements master_designationAttributes
{
  id!: number;
  name?: string;
  description?: string;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;
  hierarchy_level?: number;

  // master_designation hasMany employee_work_detail via designation
  employee_work_details!: employee_work_detail[];
  getEmployee_work_details!: Sequelize.HasManyGetAssociationsMixin<employee_work_detail>;
  setEmployee_work_details!: Sequelize.HasManySetAssociationsMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  addEmployee_work_detail!: Sequelize.HasManyAddAssociationMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  addEmployee_work_details!: Sequelize.HasManyAddAssociationsMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  createEmployee_work_detail!: Sequelize.HasManyCreateAssociationMixin<employee_work_detail>;
  removeEmployee_work_detail!: Sequelize.HasManyRemoveAssociationMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  removeEmployee_work_details!: Sequelize.HasManyRemoveAssociationsMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  hasEmployee_work_detail!: Sequelize.HasManyHasAssociationMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  hasEmployee_work_details!: Sequelize.HasManyHasAssociationsMixin<
    employee_work_detail,
    employee_work_detailId
  >;
  countEmployee_work_details!: Sequelize.HasManyCountAssociationsMixin;
  // master_designation hasMany workspace_designation via designation_id
  workspace_designations!: workspace_designation[];
  getWorkspace_designations!: Sequelize.HasManyGetAssociationsMixin<workspace_designation>;
  setWorkspace_designations!: Sequelize.HasManySetAssociationsMixin<
    workspace_designation,
    workspace_designationId
  >;
  addWorkspace_designation!: Sequelize.HasManyAddAssociationMixin<
    workspace_designation,
    workspace_designationId
  >;
  addWorkspace_designations!: Sequelize.HasManyAddAssociationsMixin<
    workspace_designation,
    workspace_designationId
  >;
  createWorkspace_designation!: Sequelize.HasManyCreateAssociationMixin<workspace_designation>;
  removeWorkspace_designation!: Sequelize.HasManyRemoveAssociationMixin<
    workspace_designation,
    workspace_designationId
  >;
  removeWorkspace_designations!: Sequelize.HasManyRemoveAssociationsMixin<
    workspace_designation,
    workspace_designationId
  >;
  hasWorkspace_designation!: Sequelize.HasManyHasAssociationMixin<
    workspace_designation,
    workspace_designationId
  >;
  hasWorkspace_designations!: Sequelize.HasManyHasAssociationsMixin<
    workspace_designation,
    workspace_designationId
  >;
  countWorkspace_designations!: Sequelize.HasManyCountAssociationsMixin;

  static initModel(sequelize: Sequelize.Sequelize): typeof master_designation {
    return master_designation.init(
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        description: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: true,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        hierarchy_level: {
          type: DataTypes.INTEGER,
          allowNull: true,
          comment:
            'Organization hierarchy level: 0=Executive, 1=VP, 2=Director, 3=Senior Manager, 4=Manager, 5=Team Lead, 6=Individual Contributor, 7=Entry Level',
        },
      },
      {
        sequelize,
        tableName: 'master_designations',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'master_designations_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
