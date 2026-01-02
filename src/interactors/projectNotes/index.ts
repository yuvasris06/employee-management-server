import { sequelize } from '@utils';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '@helpers';
import { ProjectNotes } from '@services';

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
  const transaction = await sequelize.transaction();

  try {
    const noteId = uuidv4();

    await ProjectNotes.createNote(
      {
        id: noteId,
        projectId: payload.projectId,
        title: payload.title,
        description: payload.description,
        createdBy: payload.createdBy,
        updatedBy: payload.createdBy,
      },
      transaction
    );

    await transaction.commit();
    return {
      noteId,
      projectId: payload.projectId,
      message: 'Note created successfully',
    };
  } catch (error: any) {
    console.error('Note creation failed:', error);
    await transaction.rollback();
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
    throw new AppError(
      500,
      error.message || 'Failed to fetch notes',
      'NOTES_FETCH_FAILED'
    );
  }
};

export const getNoteById = async (payload: { id: string; projectId: string }) => {
  try {
    const note = await ProjectNotes.findById(payload.id, payload.projectId);

    if (!note) {
      throw new AppError(404, 'Note not found', 'NOTE_NOT_FOUND');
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
  const transaction = await sequelize.transaction();
  try {
    const existingNote = await ProjectNotes.findById(noteId, payload.projectId);
    if (!existingNote) {
      throw new AppError(404, 'Note not found', 'NOTE_NOT_FOUND');
    }

    await ProjectNotes.updateNote(
      noteId,
      {
        title: payload.title,
        description: payload.description,
        updatedBy: payload.updatedBy,
      },
      transaction
    );

    await transaction.commit();

    return {
      noteId,
      message: 'Note updated successfully',
    };
  } catch (error: any) {
    await transaction.rollback();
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

