import type {AccountInfo} from "@/api/account-api";
import {currentUserKey, queryClient} from "@/query-client";

export function clearCurrentUser() {
    queryClient.removeQueries({queryKey: currentUserKey});
}

export function getCurrentUser() {
    return queryClient.getQueryData<AccountInfo>(currentUserKey);
}

export function hasMenu(...items: string[]) {
    return getCurrentUser()?.menus?.some(menu => items.includes(menu.key)) ?? false;
}
