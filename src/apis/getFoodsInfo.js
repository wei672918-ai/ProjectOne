import { request } from '@/utils/request'

export const getFoodsTypeList = () => {
  return request({
    url: 'type/list',
    method: 'get',
  })
}

export const getFoodsList = (params) => {
  return request({
    url: 'food/list',
    method: 'get',
    params,
  })
}

export const getFoodsByKeys = (params) => {
  return request({
    url: 'food/search',
    method: 'get',
    params,
  })
}
export const getFoodsById = (params) => {
  return request({
    url: 'food/details',
    method: 'get',
    params,
  })
}
