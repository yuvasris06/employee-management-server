import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '@helpers';
import { ProjectNotes, Projects } from '@services';
import { user } from '@models';

interface CreateNotePayload {
  projectId: string;
  title: string;
  description?: string;
  createdBy: string;
  workspaceId: string;
}

interface UpdateNotePayload {
  title?: string;
  description?: string;
  updatedBy: string;
  workspaceId: string;
}

export const createNote = async (payload: CreateNotePayload) => {
  // Validate createdBy is provided
  if (!payload.createdBy) {
    throw new AppError(400, 'Created by user ID is required', 'MISSING_CREATED_BY');
  }

  // Validate project exists BEFORE starting transaction
  // Wrap in try-catch to ensure we don't leave connection in bad state
  let existingProject;
  try {
    existingProject = await Projects.findById(payload.projectId, payload.workspaceId);
  } catch (error: any) {
    console.error('[createNote] Error validating project:', error);
    throw new AppError(500, 'Failed to validate project', 'PROJECT_VALIDATION_FAILED');
  }

  if (!existingProject) {
    throw new AppError(404, 'Project not found', 'PROJECT_NOT_FOUND');
  }

  // Validate user exists BEFORE starting transaction (to avoid foreign key constraint error)
  // Wrap in try-catch to ensure we don't leave connection in bad state
  let existingUser;
  try {
    existingUser = await user.findOne({
      where: {
        id: payload.createdBy,
        is_active: true,
      },
    });

    console.log('[createNote] User validation result:', {
      userId: payload.createdBy,
      found: !!existingUser,
      userData: existingUser ? { id: existingUser.id, is_active: existingUser.is_active } : null,
    });
  } catch (error: any) {
    console.error('[createNote] Error validating user:', {
      error: error.message,
      userId: payload.createdBy,
      stack: error.stack,
    });
    throw new AppError(500, 'Failed to validate user', 'USER_VALIDATION_FAILED');
  }

  if (!existingUser) {
    console.error('[createNote] User not found or inactive:', payload.createdBy);
    throw new AppError(
      400,
      'Invalid user ID. User does not exist or is inactive',
      'INVALID_USER_ID'
    );
  }

  // Create note directly without transaction (single INSERT doesn't need transaction)
  const noteId = uuidv4();

  try {
    console.log('[createNote] Creating note without transaction, ID:', noteId);

    await ProjectNotes.createNote(
      {
        id: noteId,
        projectId: payload.projectId,
        title: payload.title,
        description: payload.description,
        createdBy: payload.createdBy,
        updatedBy: payload.createdBy,
      },
      null // No transaction needed for single INSERT
    );

    console.log('[createNote] Note created successfully, ID:', noteId);
    return {
      noteId,
      projectId: payload.projectId,
      message: 'Note created successfully',
    };
  } catch (error: any) {
    console.error('[createNote] Note creation failed:', {
      name: error?.name,
      message: error?.message,
      stack: error?.stack,
      original: error?.original?.message,
      code: error?.original?.code,
      constraint: error?.original?.constraint,
      detail: error?.original?.detail,
      sql: error?.sql,
    });

    // Map database errors to user-friendly messages
    if (error?.name === 'SequelizeForeignKeyConstraintError' || error?.original?.code === '23503') {
      const constraint = error?.original?.constraint || '';
      if (constraint.includes('project_id')) {
        throw new AppError(400, 'Invalid project ID', 'INVALID_PROJECT_ID');
      }
      if (constraint.includes('created_by') || constraint.includes('updated_by')) {
        throw new AppError(400, 'Invalid user ID. User does not exist', 'INVALID_USER_ID');
      }
      throw new AppError(400, 'Invalid foreign key reference', 'INVALID_FOREIGN_KEY');
    }

    if (error?.code === '25P02' || error?.original?.code === '25P02') {
      // Transaction already aborted - this means a previous query failed
      throw new AppError(
        500,
        'Database transaction error. Please try again.',
        'TRANSACTION_ABORTED'
      );
    }

    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError(500, error.message || 'Note creation failed', 'NOTE_CREATION_FAILED');
  }
};

export const getNotes = async (payload: { projectId: string; workspaceId: string }) => {
  try {
    const notes = await ProjectNotes.findAll({
      projectId: payload.projectId,
      workspaceId: payload.workspaceId,
    });

    return notes;
  } catch (error: any) {
    console.error('Error fetching notes:', error.message, error);
    throw new AppError(500, error.message || 'Failed to fetch notes', 'NOTES_FETCH_FAILED');
  }
};

export const getNoteById = async (payload: { id: string; projectId: string }) => {
  try {
    const note = await ProjectNotes.findById(payload.id, payload.projectId);

    if (!note) {
      // Provide more helpful error message
      throw new AppError(
        404,
        `Note with ID ${payload.id} not found for project ${payload.projectId}. The note may have been deleted or does not exist.`,
        'NOTE_NOT_FOUND'
      );
    }

    return note;
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error fetching note by ID:', error.message, error);
    throw new AppError(500, error.message || 'Failed to fetch note', 'NOTE_FETCH_FAILED');
  }
};

export const updateNoteById = async (
  noteId: string,
  payload: UpdateNotePayload & { projectId: string }
) => {
  // Validate note exists BEFORE starting transaction
  // Include inactive notes so we can update/reactivate them
  const existingNote = await ProjectNotes.findById(noteId, payload.projectId, true);
  if (!existingNote) {
    throw new AppError(
      404,
      `Note with ID ${noteId} not found for project ${payload.projectId}. The note may have been deleted or does not exist.`,
      'NOTE_NOT_FOUND'
    );
  }

  // Validate updatedBy is provided
  if (!payload.updatedBy) {
    throw new AppError(400, 'Updated by user ID is required', 'MISSING_UPDATED_BY');
  }

  const transaction = await sequelize.transaction();
  try {
    await ProjectNotes.updateNote(
      noteId,
      {
        title: payload.title,
        description: payload.description,
        updatedBy: payload.updatedBy,
        projectId: payload.projectId, // Pass projectId for validation
      },
      transaction
    );

    await transaction.commit();

    return {
      noteId,
      message: 'Note updated successfully',
    };
  } catch (error: any) {
    // Rollback transaction immediately on any error
    try {
      await transaction.rollback();
    } catch (rollbackError: any) {
      console.error('Transaction rollback result:', rollbackError.message || 'Already rolled back');
    }

    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error updating note:', error.message, error);
    throw new AppError(500, error.message || 'Failed to update note', 'NOTE_UPDATE_FAILED');
  }
};

export const deleteNoteById = async (
  noteId: string,
  payload: { projectId: string; deleted_by: string }
) => {
  try {
    const note = await ProjectNotes.findById(noteId, payload.projectId);
    if (!note) {
      throw new AppError(404, 'Note not found', 'NOTE_NOT_FOUND');
    }

    await ProjectNotes.softDeleteNote(noteId, payload.deleted_by);

    return {
      noteId,
      message: 'Note deleted successfully',
    };
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Error deleting note:', error.message, error);
    throw new AppError(500, error.message || 'Failed to delete note', 'NOTE_DELETE_FAILED');
  }
};
