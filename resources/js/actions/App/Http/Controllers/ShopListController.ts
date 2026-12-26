import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/'
 */
const index980bb49ee7ae63891f1d891d2fbcf1c9 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index980bb49ee7ae63891f1d891d2fbcf1c9.url(options),
    method: 'get',
})

index980bb49ee7ae63891f1d891d2fbcf1c9.definition = {
    methods: ["get","head"],
    url: '/',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/'
 */
index980bb49ee7ae63891f1d891d2fbcf1c9.url = (options?: RouteQueryOptions) => {
    return index980bb49ee7ae63891f1d891d2fbcf1c9.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/'
 */
index980bb49ee7ae63891f1d891d2fbcf1c9.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index980bb49ee7ae63891f1d891d2fbcf1c9.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/'
 */
index980bb49ee7ae63891f1d891d2fbcf1c9.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index980bb49ee7ae63891f1d891d2fbcf1c9.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/'
 */
    const index980bb49ee7ae63891f1d891d2fbcf1c9Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index980bb49ee7ae63891f1d891d2fbcf1c9.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/'
 */
        index980bb49ee7ae63891f1d891d2fbcf1c9Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index980bb49ee7ae63891f1d891d2fbcf1c9.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/'
 */
        index980bb49ee7ae63891f1d891d2fbcf1c9Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index980bb49ee7ae63891f1d891d2fbcf1c9.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index980bb49ee7ae63891f1d891d2fbcf1c9.form = index980bb49ee7ae63891f1d891d2fbcf1c9Form
    /**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/shop/{shop}'
 */
const index3e53c4f42dfbfda2af7d9e70ff98db81 = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index3e53c4f42dfbfda2af7d9e70ff98db81.url(args, options),
    method: 'get',
})

index3e53c4f42dfbfda2af7d9e70ff98db81.definition = {
    methods: ["get","head"],
    url: '/shop/{shop}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/shop/{shop}'
 */
index3e53c4f42dfbfda2af7d9e70ff98db81.url = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { shop: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { shop: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    shop: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        shop: typeof args.shop === 'object'
                ? args.shop.id
                : args.shop,
                }

    return index3e53c4f42dfbfda2af7d9e70ff98db81.definition.url
            .replace('{shop}', parsedArgs.shop.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/shop/{shop}'
 */
index3e53c4f42dfbfda2af7d9e70ff98db81.get = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index3e53c4f42dfbfda2af7d9e70ff98db81.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/shop/{shop}'
 */
index3e53c4f42dfbfda2af7d9e70ff98db81.head = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index3e53c4f42dfbfda2af7d9e70ff98db81.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/shop/{shop}'
 */
    const index3e53c4f42dfbfda2af7d9e70ff98db81Form = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index3e53c4f42dfbfda2af7d9e70ff98db81.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/shop/{shop}'
 */
        index3e53c4f42dfbfda2af7d9e70ff98db81Form.get = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index3e53c4f42dfbfda2af7d9e70ff98db81.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ShopListController::index
 * @see app/Http/Controllers/ShopListController.php:28
 * @route '/shop/{shop}'
 */
        index3e53c4f42dfbfda2af7d9e70ff98db81Form.head = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index3e53c4f42dfbfda2af7d9e70ff98db81.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index3e53c4f42dfbfda2af7d9e70ff98db81.form = index3e53c4f42dfbfda2af7d9e70ff98db81Form

/**
* Multiple routes resolve to \App\Http\Controllers\ShopListController::index, so this export is a
* dictionary keyed by URI rather than a callable, with the verbs prefixed where two routes share a URI.
* Call a specific route with `index['<key>'](...)`, or import the route by name from your
* generated `routes/` directory.
*/
export const index = {
    '/': index980bb49ee7ae63891f1d891d2fbcf1c9,
    '/shop/{shop}': index3e53c4f42dfbfda2af7d9e70ff98db81,
}

/**
* @see \App\Http\Controllers\ShopListController::poll
 * @see app/Http/Controllers/ShopListController.php:57
 * @route '/shop/{shop}/poll'
 */
export const poll = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: poll.url(args, options),
    method: 'get',
})

poll.definition = {
    methods: ["get","head"],
    url: '/shop/{shop}/poll',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ShopListController::poll
 * @see app/Http/Controllers/ShopListController.php:57
 * @route '/shop/{shop}/poll'
 */
poll.url = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { shop: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { shop: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    shop: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        shop: typeof args.shop === 'object'
                ? args.shop.id
                : args.shop,
                }

    return poll.definition.url
            .replace('{shop}', parsedArgs.shop.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::poll
 * @see app/Http/Controllers/ShopListController.php:57
 * @route '/shop/{shop}/poll'
 */
poll.get = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: poll.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ShopListController::poll
 * @see app/Http/Controllers/ShopListController.php:57
 * @route '/shop/{shop}/poll'
 */
poll.head = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: poll.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ShopListController::poll
 * @see app/Http/Controllers/ShopListController.php:57
 * @route '/shop/{shop}/poll'
 */
    const pollForm = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: poll.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ShopListController::poll
 * @see app/Http/Controllers/ShopListController.php:57
 * @route '/shop/{shop}/poll'
 */
        pollForm.get = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: poll.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ShopListController::poll
 * @see app/Http/Controllers/ShopListController.php:57
 * @route '/shop/{shop}/poll'
 */
        pollForm.head = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: poll.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    poll.form = pollForm
/**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder'
 */
const builderdf255b9ad8fe0c0d7907de23a0d2f5c8 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: builderdf255b9ad8fe0c0d7907de23a0d2f5c8.url(options),
    method: 'get',
})

builderdf255b9ad8fe0c0d7907de23a0d2f5c8.definition = {
    methods: ["get","head"],
    url: '/builder',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder'
 */
builderdf255b9ad8fe0c0d7907de23a0d2f5c8.url = (options?: RouteQueryOptions) => {
    return builderdf255b9ad8fe0c0d7907de23a0d2f5c8.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder'
 */
builderdf255b9ad8fe0c0d7907de23a0d2f5c8.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: builderdf255b9ad8fe0c0d7907de23a0d2f5c8.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder'
 */
builderdf255b9ad8fe0c0d7907de23a0d2f5c8.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: builderdf255b9ad8fe0c0d7907de23a0d2f5c8.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder'
 */
    const builderdf255b9ad8fe0c0d7907de23a0d2f5c8Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: builderdf255b9ad8fe0c0d7907de23a0d2f5c8.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder'
 */
        builderdf255b9ad8fe0c0d7907de23a0d2f5c8Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: builderdf255b9ad8fe0c0d7907de23a0d2f5c8.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder'
 */
        builderdf255b9ad8fe0c0d7907de23a0d2f5c8Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: builderdf255b9ad8fe0c0d7907de23a0d2f5c8.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    builderdf255b9ad8fe0c0d7907de23a0d2f5c8.form = builderdf255b9ad8fe0c0d7907de23a0d2f5c8Form
    /**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder/{shop}'
 */
const builder32465a2b150bf98ecaecf59928b6ee46 = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: builder32465a2b150bf98ecaecf59928b6ee46.url(args, options),
    method: 'get',
})

builder32465a2b150bf98ecaecf59928b6ee46.definition = {
    methods: ["get","head"],
    url: '/builder/{shop}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder/{shop}'
 */
builder32465a2b150bf98ecaecf59928b6ee46.url = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { shop: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { shop: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    shop: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        shop: typeof args.shop === 'object'
                ? args.shop.id
                : args.shop,
                }

    return builder32465a2b150bf98ecaecf59928b6ee46.definition.url
            .replace('{shop}', parsedArgs.shop.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder/{shop}'
 */
builder32465a2b150bf98ecaecf59928b6ee46.get = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: builder32465a2b150bf98ecaecf59928b6ee46.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder/{shop}'
 */
builder32465a2b150bf98ecaecf59928b6ee46.head = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: builder32465a2b150bf98ecaecf59928b6ee46.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder/{shop}'
 */
    const builder32465a2b150bf98ecaecf59928b6ee46Form = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: builder32465a2b150bf98ecaecf59928b6ee46.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder/{shop}'
 */
        builder32465a2b150bf98ecaecf59928b6ee46Form.get = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: builder32465a2b150bf98ecaecf59928b6ee46.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ShopListController::builder
 * @see app/Http/Controllers/ShopListController.php:42
 * @route '/builder/{shop}'
 */
        builder32465a2b150bf98ecaecf59928b6ee46Form.head = (args: { shop: number | { id: number } } | [shop: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: builder32465a2b150bf98ecaecf59928b6ee46.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    builder32465a2b150bf98ecaecf59928b6ee46.form = builder32465a2b150bf98ecaecf59928b6ee46Form

/**
* Multiple routes resolve to \App\Http\Controllers\ShopListController::builder, so this export is a
* dictionary keyed by URI rather than a callable, with the verbs prefixed where two routes share a URI.
* Call a specific route with `builder['<key>'](...)`, or import the route by name from your
* generated `routes/` directory.
*/
export const builder = {
    '/builder': builderdf255b9ad8fe0c0d7907de23a0d2f5c8,
    '/builder/{shop}': builder32465a2b150bf98ecaecf59928b6ee46,
}

/**
* @see \App\Http\Controllers\ShopListController::storeItem
 * @see app/Http/Controllers/ShopListController.php:85
 * @route '/lists/{shoppingList}/items'
 */
export const storeItem = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeItem.url(args, options),
    method: 'post',
})

storeItem.definition = {
    methods: ["post"],
    url: '/lists/{shoppingList}/items',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ShopListController::storeItem
 * @see app/Http/Controllers/ShopListController.php:85
 * @route '/lists/{shoppingList}/items'
 */
storeItem.url = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return storeItem.definition.url
            .replace('{shoppingList}', parsedArgs.shoppingList.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::storeItem
 * @see app/Http/Controllers/ShopListController.php:85
 * @route '/lists/{shoppingList}/items'
 */
storeItem.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeItem.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ShopListController::storeItem
 * @see app/Http/Controllers/ShopListController.php:85
 * @route '/lists/{shoppingList}/items'
 */
    const storeItemForm = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeItem.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::storeItem
 * @see app/Http/Controllers/ShopListController.php:85
 * @route '/lists/{shoppingList}/items'
 */
        storeItemForm.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeItem.url(args, options),
            method: 'post',
        })
    
    storeItem.form = storeItemForm
/**
* @see \App\Http\Controllers\ShopListController::storeItemsBulk
 * @see app/Http/Controllers/ShopListController.php:140
 * @route '/lists/{shoppingList}/items/bulk'
 */
export const storeItemsBulk = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeItemsBulk.url(args, options),
    method: 'post',
})

storeItemsBulk.definition = {
    methods: ["post"],
    url: '/lists/{shoppingList}/items/bulk',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ShopListController::storeItemsBulk
 * @see app/Http/Controllers/ShopListController.php:140
 * @route '/lists/{shoppingList}/items/bulk'
 */
storeItemsBulk.url = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return storeItemsBulk.definition.url
            .replace('{shoppingList}', parsedArgs.shoppingList.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::storeItemsBulk
 * @see app/Http/Controllers/ShopListController.php:140
 * @route '/lists/{shoppingList}/items/bulk'
 */
storeItemsBulk.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeItemsBulk.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ShopListController::storeItemsBulk
 * @see app/Http/Controllers/ShopListController.php:140
 * @route '/lists/{shoppingList}/items/bulk'
 */
    const storeItemsBulkForm = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeItemsBulk.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::storeItemsBulk
 * @see app/Http/Controllers/ShopListController.php:140
 * @route '/lists/{shoppingList}/items/bulk'
 */
        storeItemsBulkForm.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeItemsBulk.url(args, options),
            method: 'post',
        })
    
    storeItemsBulk.form = storeItemsBulkForm
/**
* @see \App\Http\Controllers\ShopListController::ocrList
 * @see app/Http/Controllers/ShopListController.php:121
 * @route '/lists/{shoppingList}/ocr'
 */
export const ocrList = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ocrList.url(args, options),
    method: 'post',
})

ocrList.definition = {
    methods: ["post"],
    url: '/lists/{shoppingList}/ocr',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ShopListController::ocrList
 * @see app/Http/Controllers/ShopListController.php:121
 * @route '/lists/{shoppingList}/ocr'
 */
ocrList.url = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return ocrList.definition.url
            .replace('{shoppingList}', parsedArgs.shoppingList.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::ocrList
 * @see app/Http/Controllers/ShopListController.php:121
 * @route '/lists/{shoppingList}/ocr'
 */
ocrList.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ocrList.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ShopListController::ocrList
 * @see app/Http/Controllers/ShopListController.php:121
 * @route '/lists/{shoppingList}/ocr'
 */
    const ocrListForm = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: ocrList.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::ocrList
 * @see app/Http/Controllers/ShopListController.php:121
 * @route '/lists/{shoppingList}/ocr'
 */
        ocrListForm.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: ocrList.url(args, options),
            method: 'post',
        })
    
    ocrList.form = ocrListForm
/**
* @see \App\Http\Controllers\ShopListController::completeList
 * @see app/Http/Controllers/ShopListController.php:277
 * @route '/lists/{shoppingList}/complete'
 */
export const completeList = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: completeList.url(args, options),
    method: 'post',
})

completeList.definition = {
    methods: ["post"],
    url: '/lists/{shoppingList}/complete',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ShopListController::completeList
 * @see app/Http/Controllers/ShopListController.php:277
 * @route '/lists/{shoppingList}/complete'
 */
completeList.url = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return completeList.definition.url
            .replace('{shoppingList}', parsedArgs.shoppingList.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::completeList
 * @see app/Http/Controllers/ShopListController.php:277
 * @route '/lists/{shoppingList}/complete'
 */
completeList.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: completeList.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ShopListController::completeList
 * @see app/Http/Controllers/ShopListController.php:277
 * @route '/lists/{shoppingList}/complete'
 */
    const completeListForm = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: completeList.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::completeList
 * @see app/Http/Controllers/ShopListController.php:277
 * @route '/lists/{shoppingList}/complete'
 */
        completeListForm.post = (args: { shoppingList: number | { id: number } } | [shoppingList: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: completeList.url(args, options),
            method: 'post',
        })
    
    completeList.form = completeListForm
/**
* @see \App\Http\Controllers\ShopListController::toggleItem
 * @see app/Http/Controllers/ShopListController.php:183
 * @route '/items/{item}/toggle'
 */
export const toggleItem = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleItem.url(args, options),
    method: 'patch',
})

toggleItem.definition = {
    methods: ["patch"],
    url: '/items/{item}/toggle',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\ShopListController::toggleItem
 * @see app/Http/Controllers/ShopListController.php:183
 * @route '/items/{item}/toggle'
 */
toggleItem.url = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { item: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { item: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    item: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        item: typeof args.item === 'object'
                ? args.item.id
                : args.item,
                }

    return toggleItem.definition.url
            .replace('{item}', parsedArgs.item.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::toggleItem
 * @see app/Http/Controllers/ShopListController.php:183
 * @route '/items/{item}/toggle'
 */
toggleItem.patch = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: toggleItem.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\ShopListController::toggleItem
 * @see app/Http/Controllers/ShopListController.php:183
 * @route '/items/{item}/toggle'
 */
    const toggleItemForm = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: toggleItem.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::toggleItem
 * @see app/Http/Controllers/ShopListController.php:183
 * @route '/items/{item}/toggle'
 */
        toggleItemForm.patch = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: toggleItem.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    toggleItem.form = toggleItemForm
/**
* @see \App\Http\Controllers\ShopListController::updateItem
 * @see app/Http/Controllers/ShopListController.php:216
 * @route '/items/{item}'
 */
export const updateItem = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateItem.url(args, options),
    method: 'patch',
})

updateItem.definition = {
    methods: ["patch"],
    url: '/items/{item}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\ShopListController::updateItem
 * @see app/Http/Controllers/ShopListController.php:216
 * @route '/items/{item}'
 */
updateItem.url = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { item: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { item: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    item: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        item: typeof args.item === 'object'
                ? args.item.id
                : args.item,
                }

    return updateItem.definition.url
            .replace('{item}', parsedArgs.item.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::updateItem
 * @see app/Http/Controllers/ShopListController.php:216
 * @route '/items/{item}'
 */
updateItem.patch = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateItem.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\ShopListController::updateItem
 * @see app/Http/Controllers/ShopListController.php:216
 * @route '/items/{item}'
 */
    const updateItemForm = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateItem.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::updateItem
 * @see app/Http/Controllers/ShopListController.php:216
 * @route '/items/{item}'
 */
        updateItemForm.patch = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateItem.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateItem.form = updateItemForm
/**
* @see \App\Http\Controllers\ShopListController::destroyItem
 * @see app/Http/Controllers/ShopListController.php:264
 * @route '/items/{item}'
 */
export const destroyItem = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyItem.url(args, options),
    method: 'delete',
})

destroyItem.definition = {
    methods: ["delete"],
    url: '/items/{item}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\ShopListController::destroyItem
 * @see app/Http/Controllers/ShopListController.php:264
 * @route '/items/{item}'
 */
destroyItem.url = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { item: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { item: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    item: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        item: typeof args.item === 'object'
                ? args.item.id
                : args.item,
                }

    return destroyItem.definition.url
            .replace('{item}', parsedArgs.item.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ShopListController::destroyItem
 * @see app/Http/Controllers/ShopListController.php:264
 * @route '/items/{item}'
 */
destroyItem.delete = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyItem.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\ShopListController::destroyItem
 * @see app/Http/Controllers/ShopListController.php:264
 * @route '/items/{item}'
 */
    const destroyItemForm = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroyItem.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ShopListController::destroyItem
 * @see app/Http/Controllers/ShopListController.php:264
 * @route '/items/{item}'
 */
        destroyItemForm.delete = (args: { item: number | { id: number } } | [item: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroyItem.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroyItem.form = destroyItemForm
const ShopListController = { index, poll, builder, storeItem, storeItemsBulk, ocrList, completeList, toggleItem, updateItem, destroyItem }

export default ShopListController