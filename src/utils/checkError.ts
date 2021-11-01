export const checkError = (query: any) => {
    try {
        return query;
    } catch (error) {
        if (error?.parent?.detail) {
            return new Error(error?.parent?.detail)
        } else {
            return new Error(error?.errors[0]?.message)
        }
    }
}