import axios from 'axios';

const API_URL = 'https://catalog-management-system-dev-ak3ogf6zea-uc.a.run.app/cms/product/v2/filter/product';

export const fetchProducts = async (page = 1, search = '') => {
  console.log('Calling fetchProducts with:', { page, search });
  try {
    const res = await axios.post(API_URL, {
      page: page.toString(),
      pageSize: "10",
      sort: { creationDateSortOption: "DESC" },
      ...(search && { searchKeyword: search }),
    }, {
      headers: {
        'accept': 'application/json',
        'Content-Type': 'application/json',
        'x-internal-call': 'true',
      },
    });
    console.log('API Response:', res.data);
    return res.data;
  } catch (error) {
    console.error('API Error:', error);
    return { products: [], totalCount: 0 };
  }
};
