function success(data = null, message = 'ok') {
  return { code: 200, message, data };
}

function fail(message = 'error', code = 400) {
  return { code, message, data: null };
}

function list(items, total, page = 1, pageSize = 20) {
  return {
    code: 200,
    message: 'ok',
    data: {
      list: items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    }
  };
}

module.exports = { success, fail, list };
