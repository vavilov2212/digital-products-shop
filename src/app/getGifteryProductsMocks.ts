export async function getGifteryProducts(MOCK_CASE: number) {

    switch (MOCK_CASE) {
        case 1:
            // Case 1: 0 products
            return [];
        case 2:
            // Case 2: 3 products
            return [
                {
                    id: "1",
                    title: "Product 1",
                    brief: "Brief description of Product 1",
                    faces: [100, 200],
                    categories: [148],
                    number_of_uses: 5,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "2",
                    title: "Product 2",
                    brief: "Brief description of Product 2",
                    faces: [50, 150],
                    categories: [153],
                    number_of_uses: 3,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "3",
                    title: "Product 3",
                    brief: "Brief description of Product 3",
                    faces: [200],
                    categories: [82],
                    number_of_uses: 10,
                    main_image: {
                        medium: ""
                    }
                }
            ];
        case 3:
            // Case 3: 3 existing products + 2 new
            return [
                {
                    id: "1",
                    title: "Product 1",
                    brief: "Brief description of Product 1",
                    faces: [100, 200],
                    categories: [148],
                    number_of_uses: 5,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "2",
                    title: "Product 2",
                    brief: "Brief description of Product 2",
                    faces: [50, 150],
                    categories: [153],
                    number_of_uses: 3,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "3",
                    title: "Product 3",
                    brief: "Brief description of Product 3",
                    faces: [200],
                    categories: [82],
                    number_of_uses: 10,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "4",
                    title: "Product 4",
                    brief: "Brief description of Product 4",
                    faces: [300],
                    categories: [70],
                    number_of_uses: 8,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "5",
                    title: "Product 5",
                    brief: "Brief description of Product 5",
                    faces: [75, 125],
                    categories: [44],
                    number_of_uses: 2,
                    main_image: {
                        medium: ""
                    }
                }
            ];
        case 4:
            // Case 4: previous 5 products with updated description
            return [
                {
                    id: "1",
                    title: "Product 1666",
                    brief: "Updated description of Product 1",
                    faces: [100, 200],
                    categories: [148],
                    number_of_uses: 5,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "2",
                    title: "Product 2",
                    brief: "Updated description of Product 2",
                    faces: [50, 150],
                    categories: [153],
                    number_of_uses: 3,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "3",
                    title: "Product 3",
                    brief: "Updated description of Product 3",
                    faces: [200],
                    categories: [82],
                    number_of_uses: 10,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "4",
                    title: "Product 4",
                    brief: "Updated description of Product 4",
                    faces: [300],
                    categories: [70],
                    number_of_uses: 8,
                    main_image: {
                        medium: ""
                    }
                },
                {
                    id: "5",
                    title: "Product 5",
                    brief: "Updated description of Product 5",
                    faces: [75, 125],
                    categories: [44],
                    number_of_uses: 2,
                    main_image: {
                        medium: ""
                    }
                }
            ];
        case 5:
            // Case 5: only one product from those that already existed
            return [
                {
                    id: "3",
                    title: "Product 3",
                    brief: "Brief description of Product 3",
                    faces: [200],
                    categories: [82],
                    number_of_uses: 10,
                    main_image: {
                        medium: ""
                    }
                }
            ];
        default:
            throw new Error('Unknown');
    }
}
