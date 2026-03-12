// Định nghĩa giống hệt Struct bên Rust của bạn
export interface Category {
    id: string; // Uuid bên Rust sẽ biến thành string bên TS
    name: string;
    description?: string; // Dấu ? nghĩa là có thể null
    created_at: string;
}

// Bạn có thể định nghĩa luôn Payload để tạo Category ở đây
export interface CreateCategoryPayload {
    name: string;
    description?: string;
}