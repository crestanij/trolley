import ShopListController from './ShopListController'
import ShopController from './ShopController'
import HistoryController from './HistoryController'
import InsightsController from './InsightsController'
import Settings from './Settings'
import Admin from './Admin'
import Auth from './Auth'
const Controllers = {
    ShopListController: Object.assign(ShopListController, ShopListController),
ShopController: Object.assign(ShopController, ShopController),
HistoryController: Object.assign(HistoryController, HistoryController),
InsightsController: Object.assign(InsightsController, InsightsController),
Settings: Object.assign(Settings, Settings),
Admin: Object.assign(Admin, Admin),
Auth: Object.assign(Auth, Auth),
}

export default Controllers