/**
 * 统一API响应格式
 */

/**
 * 成功响应
 * @param data 响应数据
 * @param msg 响应消息
 * @param code 响应代码，默认200
 * @returns 统一格式的响应对象
 */
export const success = (data: any, msg = '操作成功', code = 0) => ({
  code,
  data,
  msg,
});

/**
 * 错误响应
 * @param msg 错误消息
 * @param code 错误代码，默认500
 * @param data 可选的错误数据
 * @returns 统一格式的错误响应对象
 */
export const error = (msg = '服务器内部错误', code = 500, data = null) => ({
  code,
  data,
  msg,
});

/**
 * 未授权响应（401）
 * @param msg 错误消息
 * @param data 可选的错误数据
 * @returns 统一格式的未授权响应对象
 */
export const unauthorized = (msg = '未授权', data = null) => ({
  code: 401,
  data,
  msg,
});

/**
 * 禁止访问响应（403）
 * @param msg 错误消息
 * @param data 可选的错误数据
 * @returns 统一格式的禁止访问响应对象
 */
export const forbidden = (msg = '禁止访问', data = null) => ({
  code: 403,
  data,
  msg,
});

/**
 * 无效请求响应（400）
 * @param msg 错误消息
 * @param data 可选的错误数据
 * @returns 统一格式的无效请求响应对象
 */
export const badRequest = (msg = '无效请求', data = null) => ({
  code: 400,
  data,
  msg,
});

/**
 * 资源不存在响应（404）
 * @param msg 错误消息
 * @param data 可选的错误数据
 * @returns 统一格式的资源不存在响应对象
 */
export const notFound = (msg = '资源不存在', data = null) => ({
  code: 404,
  data,
  msg,
});

/**
 * 分页数据响应
 * @param list 数据列表
 * @param total 总记录数
 * @param page 当前页码
 * @param pageSize 每页数量
 * @param msg 响应消息
 * @param code 响应代码，默认200
 * @returns 统一格式的分页响应对象
 */
export const page = (
  list: any[],
  total: number,
  page: number = 1,
  pageSize: number = 10,
  msg = '查询成功',
  code = 0
) => ({
  code,
  data: {
    list,
    pagination: {
      total,
      page,
      pageSize,
    },
  },
  msg,
});