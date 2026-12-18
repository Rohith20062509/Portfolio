import {wall} from './wall'

export default {
  async fetch(request: Request, env: { DB: D1Database, ASSETS: Fetcher }) {
    if(new URL(request.url).pathname==='/api/wall') return wall(request,env.DB)
    return env.ASSETS.fetch(request)
  }
}
