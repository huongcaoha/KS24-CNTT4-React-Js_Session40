import { use, useEffect, useMemo, useState } from "react";
import {
  Button,
  Form,
  Image,
  Input,
  Modal,
  Pagination,
  Select,
  Table,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { v4 as uuidv4 } from "uuid";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../store/stores";
import type { Product, ProductStatus } from "../types/type";
import { addProduct, deleteProduct, getAllProduct, updateProduct } from "../store/productSlice";
import axios from "axios";
import { getAllCategory } from "../store/categorySlice";
import { useForm } from "antd/es/form/Form";



export default function Products() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const rows = useSelector((state: RootState) => state.productManager);
  const categories = useSelector((state: RootState) => state.categoryManager);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [form] = useForm();

  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "">("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  useEffect(() => {
    dispatch(getAllProduct());
    dispatch(getAllCategory());
  }, [dispatch])


  const filtered = useMemo(() => {
    return rows
      .filter((r) =>
        search
          ? (r.name + r.code).toLowerCase().includes(search.toLowerCase())
          : true
      )
      .filter((r) => (statusFilter ? r.status === statusFilter : true));
  }, [rows, search, statusFilter]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const columns: ColumnsType<Product> = [
    { title: "Mã", dataIndex: "code", key: "code", width: 120 },
    { title: "Tên", dataIndex: "name", key: "name" },
    { title: "Danh mục", dataIndex: "category", key: "category", width: 160 },
    {
      title: "Giá",
      dataIndex: "price",
      key: "price",
      width: 140,
      render: (v: number) => v.toLocaleString() + " đ",
    },
    {
      title: "Ảnh",
      dataIndex: "image",
      key: "image",
      width: 120,
      render: (src: string) => (src ? <Image src={src} width={50} height={50} /> : "-"),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (s: string) => (s === "active" ? "Hoạt động" : "Ngừng"),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 160,
      render: (_, record) => (
        <div className="flex gap-2">
          <Button size="small" type="primary" onClick={() => onEdit(record)}>
            Sửa
          </Button>
          <Button size="small" danger onClick={() => onDelete(record.id)}>
            Xóa
          </Button>
        </div>
      ),
    },
  ];

  function onAdd() {
    setEditing(null);
    setOpen(true);
  }

  function cancelForm() {
    setEditing(null);
    setOpen(false);
    setPreview(null);
  };

  function onEdit(row: Product) {
    setEditing(row);
    setOpen(true);
    setPreview(row.image);
  }

  function onDelete(id: string) {
    const confirm = window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này?");
    if (!confirm) return;
    dispatch(deleteProduct(id));
    alert("Xóa sản phẩm thành công!");
  }

  interface ProductFormValues {
    code: string;
    name: string;
    category: string;
    price: number | string;
    image?: File;
    status: ProductStatus;
  }
  const uploadImage = async () => {
    try {
      setIsLoading(true);
      if (file !== null) {
        const data = new FormData();
        data.append("file", file);
        data.append("upload_preset", import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
        data.append("cloud_name", import.meta.env.VITE_CLOUDINARY_CLOUD_NAME);

        const response = await axios.post(`https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`, data);
        return response.data.secure_url;
      } else {
        return null;
      }
    } catch (error) {
      alert(error);
    } finally {
      setIsLoading(false);
    }
  }
  const onSubmit = async (values: ProductFormValues) => {
    if (editing) {
      let imageUrl = null;
      if (file === null) {
        imageUrl = editing.image;
      } else {
        imageUrl = await uploadImage();
      }
      const productUpdate: Product = {
        id: editing.id,
        code: values.code,
        name: values.name,
        category: values.category,
        price: Number(values.price) || 0,
        image: imageUrl,
        status: values.status,
      };
      try {
        setIsLoading(true);
        dispatch(updateProduct(productUpdate));
        alert("Cập nhật sản phẩm thành công!");
        cancelForm();
        form.resetFields();
      } catch (error) {
        alert(error);
      } finally {
        setIsLoading(false);
      }
    } else {
      const imageUrl = await uploadImage();
      if (imageUrl === null) {
        alert("Vui lòng chọn ảnh !")
        return;
      }
      const newProduct: Product = {
        id: uuidv4(),
        code: values.code,
        name: values.name,
        category: values.category,
        price: Number(values.price) || 0,
        image: imageUrl,
        status: values.status,
      };

      try {
        setIsLoading(true);
        dispatch(addProduct(newProduct));
        setOpen(false);
        alert("Thêm mới sản phẩm thành công!");
      } catch (error) {
        alert(error);
      } finally {
        setIsLoading(false);
      }
    };
    setPreview(null);
    setFile(null);
    form.resetFields();
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setPreview(URL.createObjectURL(e.target.files[0]));
      form.setFieldsValue({ image: e.target.files[0] });
    }
  };

  return (
    <div className="space-y-4">

      <div className="flex justify-between items-center">
        <div className="text-lg font-semibold">Quản lý sản phẩm</div>
        <Button type="primary" onClick={onAdd}>
          Thêm mới
        </Button>
      </div>

      <div className="flex justify-end gap-3">
        <Select
          placeholder="Trạng thái"
          className="min-w-40"
          allowClear
          value={statusFilter || undefined}
          onChange={(v) => setStatusFilter((v as ProductStatus) || "")}
          options={[
            { value: "all", label: "Tất cả" },
            { value: "active", label: "Hoạt động" },
            { value: "inactive", label: "Ngừng hoạt động" },
          ]}
        />
        <Input
          style={{ width: "300px" }}
          placeholder="Tìm kiếm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Table
        columns={columns}
        dataSource={paged}
        pagination={false}
        rowKey="id"
      />

      <div className="flex justify-end">
        <Pagination
          current={page}
          pageSize={pageSize}
          total={filtered.length}
          onChange={setPage}
        />
      </div>

      <Modal
        title={editing ? "Sửa sản phẩm" : "Thêm mới sản phẩm"}
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onSubmit}
          initialValues={editing ?? { status: "active" }}
        >
          <Form.Item
            name="code"
            label="Mã"
            rules={[{ required: true, message: "Nhập mã" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="name"
            label="Tên"
            rules={[{ required: true, message: "Nhập tên" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="category"
            label="Danh mục"
            rules={[{ required: true, message: "Chọn danh mục" }]}
          >
            <Select
              options={categories.map((cate) => ({
                value: cate.name,
                label: cate.name,
              }))}
              placeholder="Nhập tên danh mục"
            />
          </Form.Item>
          {
            isLoading && <div>
              <h1 style={{ textAlign: "center", color: "blue", fontSize: "30px" }}>Chờ tý đang tải ...</h1>
            </div>
          }
          <Form.Item
            name="price"
            label="Giá"
            rules={[{ required: true, message: "Nhập giá" }]}
          >
            <Input type="number" min={0} />
          </Form.Item>
          <Form.Item name="image" label="Ảnh (URL)">
            <Input type="file" accept="image/*" onChange={handleFileChange} />
            {
              preview && <div>
                <img src={preview} alt={preview} width={50} height={50} />
              </div>
            }
          </Form.Item>
          <Form.Item
            name="status"
            label="Trạng thái"
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { value: "active", label: "Hoạt động" },
                { value: "inactive", label: "Ngừng" },
              ]}
            />
          </Form.Item>
          <Form.Item noStyle>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setOpen(false)}>Hủy</Button>
              <Button type="primary" htmlType="submit">
                Lưu
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
