export const isEmpty = (obj: object[], field: string) => {
    return obj.filter((el: any) => el[field] !== null);
}