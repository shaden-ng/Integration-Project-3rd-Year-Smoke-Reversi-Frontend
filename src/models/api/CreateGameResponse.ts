// TODO (Backend): Standardize on either 'gameId' or 'id', not both
export interface CreateGameResponse {
    gameId?: string;
    id?: string;
}