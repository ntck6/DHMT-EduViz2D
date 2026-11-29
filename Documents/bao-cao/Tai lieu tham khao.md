# Tài liệu tham khảo

> Chốt 30/11/2026. Mỗi bài báo gắn với một phương pháp ở Ch3 hoặc một thí nghiệm ở Ch4 (cột "Dùng ở" chỉ để nhóm theo dõi, xóa khi ghép Word). Khi ghép báo cáo, đánh số lại theo thứ tự xuất hiện. Bản PDF đặt ở `Reference/`.

## Bài báo

**Trọng tâm – bài 1 Sắp xếp (CPU / GPU / lai)**

[1] J. Chhugani, A. D. Nguyen, V. W. Lee, W. Macy, M. Hagog, Y.-K. Chen, A. Baransi, S. Kumar, P. Dubey. *Efficient implementation of sorting on multi-core SIMD CPU architecture*. Proceedings of the VLDB Endowment 1(2): 1313–1324, 2008. DOI 10.14778/1454159.1454171.
— Dùng ở: Ch2 2.2 · Ch3 3.2 · Ch4 4.3, 4.5 (giả thuyết G1).

[2] N. Satish, M. Harris, M. Garland. *Designing efficient sorting algorithms for manycore GPUs*. IEEE International Parallel and Distributed Processing Symposium (IPDPS), 2009. DOI 10.1109/IPDPS.2009.5161005.
— Dùng ở: Ch2 2.3 · Ch3 3.3 · Ch4 4.3, 4.4 (G2, G3).

[3] M. Gowanlock, B. Karsin. *A hybrid CPU/GPU approach for optimizing sorting throughput*. Parallel Computing 85: 45–55, 2019. DOI 10.1016/j.parco.2019.01.004.
— Dùng ở: Ch2 2.4 · **Ch3 3.4 (cài đặt theo bài này)** · Ch4 4.3, 4.5 (G4) · Ch5.

**Bổ trợ – chép dữ liệu, bài 2 Tìm kiếm, bài 3 Đồ thị**

[4] M. Gowanlock, B. Karsin, Z. Fink, J. Wright. *Accelerating the unacceleratable: Hybrid CPU/GPU algorithms for memory-bound database primitives*. International Workshop on Data Management on New Hardware (DaMoN), 2019. DOI 10.1145/3329785.3329926.
— Dùng ở: Ch2 2.4 · Ch3 3.6 (tìm kiếm hàng loạt CPU / GPU / lai) · Ch4 4.4, 4.6 (G3).

[5] M. Gowanlock, Z. Fink, B. Karsin, J. Wright. *A study of work distribution and contention in database primitives on heterogeneous CPU/GPU architectures*. ACM/SIGAPP Symposium on Applied Computing (SAC), 2021. DOI 10.1145/3412841.3441913.
— Dùng ở: Ch2 2.4 · Ch5 5.1, 5.2 (giải thích khi cách lai nhanh kém dự kiến).

[8] P. Harish, P. J. Narayanan. *Accelerating large graph algorithms on the GPU using CUDA*. International Conference on High-Performance Computing (HiPC), Lecture Notes in Computer Science 4873: 197–208, 2007. DOI 10.1007/978-3-540-77220-0_21.
— Dùng ở: Ch3 3.7 (BFS, Bellman–Ford trên GPU) · Ch4 4.7.

[9] S. Hong, T. Oguntebi, K. Olukotun. *Efficient parallel graph exploration on multi-core CPU and GPU*. International Conference on Parallel Architectures and Compilation Techniques (PACT), 78–88, 2011. DOI 10.1109/PACT.2011.14.
— Dùng ở: Ch5 5.3 (hướng phát triển: BFS lai chọn CPU hay GPU cho từng tầng). Không cần PDF.

## Tài liệu chuẩn

[6] Khronos Group. *WebGL 2.0 Specification*.
— Dùng ở: Ch1, Ch3 (texture, framebuffer, `readPixels`, instancing).

[7] WHATWG. *HTML Living Standard – The canvas element*.
— Dùng ở: Ch1, Ch3 (canvas, `toBlob`, `captureStream`).

## Đã xét, không dùng

S. Beamer et al., Direction-optimizing BFS (SC 2012) và P.-V. Khuong, P. Morin, Array layouts for comparison-based searching (ACM JEA 22, 2017): không có thí nghiệm tương ứng trong đồ án.
