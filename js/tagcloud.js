// 3D标签云实现
class TagCloud {
    constructor(container, tags, options = {}) {
        this.container = container;
        this.tags = tags;
        this.options = Object.assign({
            radius: 150,
            maxSpeed: 'normal',
            initSpeed: 'normal',
            direction: 135,
            keep: true
        }, options);
        
        this.radius = this.options.radius;
        this.direction = this.options.direction;
        this.keep = this.options.keep;
        this.maxSpeed = this.getSpeed(this.options.maxSpeed);
        this.initSpeed = this.getSpeed(this.options.initSpeed);
        this.speed = this.initSpeed;
        
        this.paused = false;
        this.tagsElements = [];
        this.angles = [];
        this.positions = [];
        
        this.mouseX = 0;
        this.mouseY = 0;
        
        this.init();
    }
    
    getSpeed(speed) {
        const speeds = {
            slow: 0.5,
            normal: 1,
            fast: 2
        };
        return typeof speed === 'number' ? speed : speeds[speed] || speeds.normal;
    }
    
    init() {
        // 创建标签元素
        this.tags.forEach((tag, index) => {
            const element = document.createElement('a');
            element.className = 'tagcloud-item';
            element.textContent = tag.text;
            element.style.position = 'absolute';
            element.style.display = 'inline-block';
            element.style.textAlign = 'center';
            element.style.textDecoration = 'none';
            element.style.cursor = 'pointer';
            element.style.transition = 'all 0.3s ease';
            
            // 设置标签大小
            const fontSize = Math.floor(Math.random() * 20) + 16;
            element.style.fontSize = fontSize + 'px';
            
            // 设置标签颜色
            element.style.color = `hsl(${Math.random() * 360}, 70%, 60%)`;
            
            // 添加点击事件
            if (tag.onclick) {
                element.addEventListener('click', tag.onclick);
            }
            
            this.container.appendChild(element);
            this.tagsElements.push(element);
            
            // 初始化角度
            const angle = {
                phi: Math.random() * Math.PI * 2,
                theta: Math.random() * Math.PI * 2
            };
            this.angles.push(angle);
            
            // 计算初始位置
            this.positions.push(this.calculatePosition(angle.phi, angle.theta));
        });
        
        // 设置容器样式
        this.container.style.position = 'relative';
        this.container.style.width = (this.radius * 2) + 'px';
        this.container.style.height = (this.radius * 2) + 'px';
        this.container.style.margin = '0 auto';
        this.container.style.perspective = '1000px';
        
        // 添加鼠标事件
        this.container.addEventListener('mouseenter', () => {
            this.paused = true;
        });
        
        this.container.addEventListener('mouseleave', () => {
            this.paused = false;
        });
        
        document.addEventListener('mousemove', (e) => {
            const rect = this.container.getBoundingClientRect();
            this.mouseX = e.clientX - (rect.left + rect.width / 2);
            this.mouseY = e.clientY - (rect.top + rect.height / 2);
        });
        
        // 开始动画
        this.animate();
    }
    
    calculatePosition(phi, theta) {
        const x = this.radius * Math.sin(phi) * Math.cos(theta);
        const y = this.radius * Math.sin(phi) * Math.sin(theta);
        const z = this.radius * Math.cos(phi);
        return { x, y, z };
    }
    
    updatePositions() {
        this.angles.forEach((angle, index) => {
            // 更新角度
            angle.phi += 0.005 * this.speed;
            angle.theta += 0.003 * this.speed;
            
            // 计算新位置
            const position = this.calculatePosition(angle.phi, angle.theta);
            this.positions[index] = position;
            
            // 更新标签样式
            const element = this.tagsElements[index];
            const scale = 1;
            const opacity = 1; // 始终保持完全不透明
            
            element.style.left = (position.x + this.radius - element.offsetWidth / 2) + 'px';
            element.style.top = (position.y + this.radius - element.offsetHeight / 2) + 'px';
            element.style.transform = `translateZ(${position.z}px) scale(${scale})`;
            element.style.opacity = opacity;
            element.style.zIndex = Math.floor(scale * 100);
        });
    }
    
    animate() {
        if (!this.paused) {
            this.updatePositions();
        }
        requestAnimationFrame(() => this.animate());
    }
}

// 导出到全局变量
window.TagCloud = TagCloud;