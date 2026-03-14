export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    // Messages user-friendly pour les erreurs connues
    const msg = error.message;

    if (msg.includes('UNIQUE constraint failed: users.email')) {
      return 'Cet email est déjà utilisé';
    }
    if (msg.includes('UNIQUE constraint failed: users.username')) {
      return "Ce nom d'utilisateur est déjà pris";
    }
    if (msg.includes('FOREIGN KEY constraint failed')) {
      return 'Impossible de supprimer : des données liées existent encore';
    }
    if (msg.includes('no such table')) {
      return 'Erreur de base de données. Essayez de relancer l\'application';
    }

    return msg;
  }

  if (typeof error === 'string') {
    return error;
  }

  return 'Une erreur inattendue est survenue';
}

export function logError(context: string, error: unknown) {
  console.error(`[${context}]`, error instanceof Error ? error.message : error);
}