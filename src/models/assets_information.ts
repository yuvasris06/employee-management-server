import * as Sequelize from 'sequelize';
import { DataTypes, Model, Optional } from 'sequelize';
import type { asset_image, asset_imageId } from './asset_image';
import type { asset_user_information, asset_user_informationId } from './asset_user_information';
import type { user, userId } from './user';
import type { workspace, workspaceId } from './workspace';

export interface assets_informationAttributes {
  id: string;
  workspace_id?: string;
  asset_tag?: string;
  asset_name: string;
  model_name?: string;
  category?: string;
  asset_type?: string;
  amount?: number;
  identification_name?: string;
  identification_type?: string;
  condition?: string;
  remarks?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;
}

export type assets_informationPk = 'id';
export type assets_informationId = assets_information[assets_informationPk];
export type assets_informationOptionalAttributes =
  | 'workspace_id'
  | 'asset_tag'
  | 'model_name'
  | 'category'
  | 'asset_type'
  | 'amount'
  | 'identification_name'
  | 'identification_type'
  | 'condition'
  | 'remarks'
  | 'is_active'
  | 'is_deleted'
  | 'created_by'
  | 'created_at'
  | 'updated_by'
  | 'updated_at'
  | 'deleted_by'
  | 'deleted_at';
export type assets_informationCreationAttributes = Optional<
  assets_informationAttributes,
  assets_informationOptionalAttributes
>;

export class assets_information
  extends Model<assets_informationAttributes, assets_informationCreationAttributes>
  implements assets_informationAttributes
{
  id!: string;
  workspace_id?: string;
  asset_tag?: string;
  asset_name!: string;
  model_name?: string;
  category?: string;
  asset_type?: string;
  amount?: number;
  identification_name?: string;
  identification_type?: string;
  condition?: string;
  remarks?: string;
  is_active?: boolean;
  is_deleted?: boolean;
  created_by?: string;
  created_at?: Date;
  updated_by?: string;
  updated_at?: Date;
  deleted_by?: string;
  deleted_at?: Date;

  // assets_information hasMany asset_image via asset_id
  asset_images!: asset_image[];
  getAsset_images!: Sequelize.HasManyGetAssociationsMixin<asset_image>;
  setAsset_images!: Sequelize.HasManySetAssociationsMixin<asset_image, asset_imageId>;
  addAsset_image!: Sequelize.HasManyAddAssociationMixin<asset_image, asset_imageId>;
  addAsset_images!: Sequelize.HasManyAddAssociationsMixin<asset_image, asset_imageId>;
  createAsset_image!: Sequelize.HasManyCreateAssociationMixin<asset_image>;
  removeAsset_image!: Sequelize.HasManyRemoveAssociationMixin<asset_image, asset_imageId>;
  removeAsset_images!: Sequelize.HasManyRemoveAssociationsMixin<asset_image, asset_imageId>;
  hasAsset_image!: Sequelize.HasManyHasAssociationMixin<asset_image, asset_imageId>;
  hasAsset_images!: Sequelize.HasManyHasAssociationsMixin<asset_image, asset_imageId>;
  countAsset_images!: Sequelize.HasManyCountAssociationsMixin;
  // assets_information hasMany asset_user_information via asset_id
  asset_user_informations!: asset_user_information[];
  getAsset_user_informations!: Sequelize.HasManyGetAssociationsMixin<asset_user_information>;
  setAsset_user_informations!: Sequelize.HasManySetAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  addAsset_user_information!: Sequelize.HasManyAddAssociationMixin<
    asset_user_information,
    asset_user_informationId
  >;
  addAsset_user_informations!: Sequelize.HasManyAddAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  createAsset_user_information!: Sequelize.HasManyCreateAssociationMixin<asset_user_information>;
  removeAsset_user_information!: Sequelize.HasManyRemoveAssociationMixin<
    asset_user_information,
    asset_user_informationId
  >;
  removeAsset_user_informations!: Sequelize.HasManyRemoveAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  hasAsset_user_information!: Sequelize.HasManyHasAssociationMixin<
    asset_user_information,
    asset_user_informationId
  >;
  hasAsset_user_informations!: Sequelize.HasManyHasAssociationsMixin<
    asset_user_information,
    asset_user_informationId
  >;
  countAsset_user_informations!: Sequelize.HasManyCountAssociationsMixin;
  // assets_information belongsTo user via created_by
  created_by_user!: user;
  getCreated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setCreated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createCreated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // assets_information belongsTo user via deleted_by
  deleted_by_user!: user;
  getDeleted_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setDeleted_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createDeleted_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // assets_information belongsTo user via updated_by
  updated_by_user!: user;
  getUpdated_by_user!: Sequelize.BelongsToGetAssociationMixin<user>;
  setUpdated_by_user!: Sequelize.BelongsToSetAssociationMixin<user, userId>;
  createUpdated_by_user!: Sequelize.BelongsToCreateAssociationMixin<user>;
  // assets_information belongsTo workspace via workspace_id
  workspace!: workspace;
  getWorkspace!: Sequelize.BelongsToGetAssociationMixin<workspace>;
  setWorkspace!: Sequelize.BelongsToSetAssociationMixin<workspace, workspaceId>;
  createWorkspace!: Sequelize.BelongsToCreateAssociationMixin<workspace>;

  static initModel(sequelize: Sequelize.Sequelize): typeof assets_information {
    return assets_information.init(
      {
        id: {
          type: DataTypes.UUID,
          allowNull: false,
          primaryKey: true,
        },
        workspace_id: {
          type: DataTypes.UUID,
          allowNull: true,
          references: {
            model: 'workspaces',
            key: 'id',
          },
        },
        asset_tag: {
          type: DataTypes.STRING(255),
          allowNull: true,
          unique: 'assets_informations_asset_tag_key',
        },
        asset_name: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        model_name: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        category: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        asset_type: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        amount: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        identification_name: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        identification_type: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        condition: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        remarks: {
          type: DataTypes.TEXT,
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
        tableName: 'assets_informations',
        schema: 'public',
        timestamps: false,
        indexes: [
          {
            name: 'assets_informations_asset_tag_key',
            unique: true,
            fields: [{ name: 'asset_tag' }],
          },
          {
            name: 'assets_informations_pkey',
            unique: true,
            fields: [{ name: 'id' }],
          },
        ],
      }
    );
  }
}
