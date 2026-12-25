import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\ShopListController::store
 * @see app/Http/Controllers/ShopListController.php:88
 * @route '/lists/{shoppingList}/items'
 */
export const store = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/lists/{shoppingList}/items',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ShopListController::store
 * @see app/Http/Controllers/ShopListController.php:88
 * @route '/lists/{shoppingList}/items'
 */
store.url = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { shoppingList: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { shoppingList: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    shoppingList: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        shoppingList: typeof args.shoppingList === 'object'
                ? args.shoppingList.id
                : args.shoppingList,
                }

    return store.definition.url
            .replace('{shoppingList}', parsedArgs.shoppingList.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::store
 * @see app/Http/Controllers/ShopListController.php:88
 * @route '/lists/{shoppingList}/items'
 */
store.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ShopListController::store
 * @see app/Http/Controllers/ShopListController.php:88
 * @route '/lists/{shoppingList}/items'
 */
    const storeForm = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::store
 * @see app/Http/Controllers/ShopListController.php:88
 * @route '/lists/{shoppingList}/items'
 */
        storeForm.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const items = {
    store: Object.assign(store, store),
}

export default items