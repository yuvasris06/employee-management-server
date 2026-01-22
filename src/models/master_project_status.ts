import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { project, projectId } from './project';

export interface master_project_statusAttributes {
  id: number;
  name: string;
  description?: string;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export type master_project_statusPk = 'id';
export type master_project_statusId = master_project_status[master_project_statusPk];
export type master_project_statusOptionalAttributes =
  | 'description'
  | 'is_active'
  | 'created_at'
  | 'updated_at';
export type master_project_statusCreationAttributes = Optional<
  master_project_statusAttributes,
  master_project_statusOptionalAttributes
>;

export class master_project_status
  extends Model<master_project_statusAttributes, master_project_statusCreationAttributes>
  implements master_project_statusAttributes
{
  id!: number;
  name!: string;
  description?: string;
  is_active?: boolean;
  created_at?: Date;
  updated_at?: Date;

  // master_project_status hasMany project via status_id
  projects!: project[];
  getProjects!: Sequelize.HasManyGetAssociationsMixin<project>;
  setProjects!: Sequelize.HasManySetAssociationsMixin<project, projectId>;
  addProject!: Sequelize.HasManyAddAssociationMixin<project, projectId>;
  addProjects!: Sequelize.HasManyAddAssociationsMixin<project, projectId>;
  createProject!: Sequelize.HasManyCreateAssociationMixin<project>;
  removeProject!: Sequelize.HasManyRemoveAssociationMixin<project, projectId>;
  removeProjects!: Sequelize.HasManyRemoveAssociationsMixin<project, projectId>;
  hasProject!: Sequelize.HasManyHasAssociationMixin<project, projectId>;
  hasProjects!: Sequelize.HasManyHasAssociationsMixin<project, projectId>;
  countProjects!: Sequelize.HasManyCountAssociationsMixin;

  static initModel(sequelize: Sequelize.Sequelize): typeof master_project_status {
    return master_project_status.init(
      {
        id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          primaryKey: true,
        },
        name: {
          type: DataTypes.STRING(255),
          allowNull: false,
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
      },
      {
        sequelize,
        tableName: 'master_project_statuses',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'master_project_statuses_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
