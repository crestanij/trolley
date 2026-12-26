import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\ShopListController::store
 * @see app/Http/Controllers/ShopListController.php:85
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
 * @see app/Http/Controllers/ShopListController.php:85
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
 * @see app/Http/Controllers/ShopListController.php:85
 * @route '/lists/{shoppingList}/items'
 */
store.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ShopListController::store
 * @see app/Http/Controllers/ShopListController.php:85
 * @route '/lists/{shoppingList}/items'
 */
    const storeForm = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::store
 * @see app/Http/Controllers/ShopListController.php:85
 * @route '/lists/{shoppingList}/items'
 */
        storeForm.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\ShopListController::bulk
 * @see app/Http/Controllers/ShopListController.php:140
 * @route '/lists/{shoppingList}/items/bulk'
 */
export const bulk = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulk.url(args, options),
    method: 'post',
})

bulk.definition = {
    methods: ["post"],
    url: '/lists/{shoppingList}/items/bulk',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ShopListController::bulk
 * @see app/Http/Controllers/ShopListController.php:140
 * @route '/lists/{shoppingList}/items/bulk'
 */
bulk.url = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return bulk.definition.url
            .replace('{shoppingList}', parsedArgs.shoppingList.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::bulk
 * @see app/Http/Controllers/ShopListController.php:140
 * @route '/lists/{shoppingList}/items/bulk'
 */
bulk.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulk.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ShopListController::bulk
 * @see app/Http/Controllers/ShopListController.php:140
 * @route '/lists/{shoppingList}/items/bulk'
 */
    const bulkForm = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: bulk.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::bulk
 * @see app/Http/Controllers/ShopListController.php:140
 * @route '/lists/{shoppingList}/items/bulk'
 */
        bulkForm.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: bulk.url(args, options),
            method: 'post',
        })
    
    bulk.form = bulkForm
const items = {
    store: Object.assign(store, store),
bulk: Object.assign(bulk, bulk),
}

export default items