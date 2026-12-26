import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import items from './items'
/**
* @see \App\Http\Controllers\ShopListController::ocr
 * @see app/Http/Controllers/ShopListController.php:121
 * @route '/lists/{shoppingList}/ocr'
 */
export const ocr = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ocr.url(args, options),
    method: 'post',
})

ocr.definition = {
    methods: ["post"],
    url: '/lists/{shoppingList}/ocr',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ShopListController::ocr
 * @see app/Http/Controllers/ShopListController.php:121
 * @route '/lists/{shoppingList}/ocr'
 */
ocr.url = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return ocr.definition.url
            .replace('{shoppingList}', parsedArgs.shoppingList.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::ocr
 * @see app/Http/Controllers/ShopListController.php:121
 * @route '/lists/{shoppingList}/ocr'
 */
ocr.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ocr.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ShopListController::ocr
 * @see app/Http/Controllers/ShopListController.php:121
 * @route '/lists/{shoppingList}/ocr'
 */
    const ocrForm = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: ocr.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::ocr
 * @see app/Http/Controllers/ShopListController.php:121
 * @route '/lists/{shoppingList}/ocr'
 */
        ocrForm.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: ocr.url(args, options),
            method: 'post',
        })
    
    ocr.form = ocrForm
/**
* @see \App\Http\Controllers\ShopListController::complete
 * @see app/Http/Controllers/ShopListController.php:277
 * @route '/lists/{shoppingList}/complete'
 */
export const complete = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

complete.definition = {
    methods: ["post"],
    url: '/lists/{shoppingList}/complete',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ShopListController::complete
 * @see app/Http/Controllers/ShopListController.php:277
 * @route '/lists/{shoppingList}/complete'
 */
complete.url = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return complete.definition.url
            .replace('{shoppingList}', parsedArgs.shoppingList.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::complete
 * @see app/Http/Controllers/ShopListController.php:277
 * @route '/lists/{shoppingList}/complete'
 */
complete.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ShopListController::complete
 * @see app/Http/Controllers/ShopListController.php:277
 * @route '/lists/{shoppingList}/complete'
 */
    const completeForm = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: complete.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::complete
 * @see app/Http/Controllers/ShopListController.php:277
 * @route '/lists/{shoppingList}/complete'
 */
        completeForm.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: complete.url(args, options),
            method: 'post',
        })
    
    complete.form = completeForm
const lists = {
    items: Object.assign(items, items),
ocr: Object.assign(ocr, ocr),
complete: Object.assign(complete, complete),
}

export default lists