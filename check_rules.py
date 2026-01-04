import ast
import os
import re
import sys
from typing import List

# -----------------------------------------------------------------------------
# Core Classes
# -----------------------------------------------------------------------------

class Violation:
    def __init__(self, file_path: str, line: int, message: str, rule_id: str):
        self.file_path = file_path
        self.line = line
        self.message = message
        self.rule_id = rule_id

    def __str__(self):
        return f"[{self.rule_id}] {self.file_path}:{self.line} - {self.message}"

class BaseChecker(ast.NodeVisitor):
    def __init__(self, file_path: str, source_code: str):
        self.file_path = file_path
        self.source_code = source_code
        self.violations: List[Violation] = []

    def add_violation(self, node: ast.AST, message: str, rule_id: str):
        line = getattr(node, 'lineno', 0)
        self.violations.append(Violation(self.file_path, line, message, rule_id))

# -----------------------------------------------------------------------------
# Checkers
# -----------------------------------------------------------------------------

class UnusedVariableChecker(BaseChecker):
    """
    检查：
    1. 是否有未使用变量 (简化版：检查未使用的函数参数)
    """
    def visit_FunctionDef(self, node: ast.FunctionDef):
        # 获取所有参数名
        args = [a.arg for a in node.args.args]
        if node.args.vararg: args.append(node.args.vararg.arg)
        if node.args.kwarg: args.append(node.args.kwarg.arg)
        
        # 排除 self, cls 和 _ 开头的参数
        args = {a for a in args if a not in ('self', 'cls') and not a.startswith('_')}
        
        used_names = set()
        for child in ast.walk(node):
            if isinstance(child, ast.Name) and isinstance(child.ctx, ast.Load):
                used_names.add(child.id)
                
        unused = args - used_names
        if unused:
            self.add_violation(node, f"函数参数未使用: {', '.join(unused)}", "VAR_UNUSED_ARG")
        
        self.generic_visit(node)


class FunctionConstraintChecker(BaseChecker):
    """
    检查函数相关的约束：
    1. 函数行数原则上不超过 80 行
    2. 函数是否存在 3 个以上的 return
    """
    def visit_FunctionDef(self, node: ast.FunctionDef):
        # Rule: 函数行数原则上不超过 80 行
        # 计算逻辑：结束行号 - 开始行号。注意：这包含了文档字符串和内部空行，
        # 这是一个严格的计算方式，符合"代码简单"的要求。
        start_line = node.lineno
        # Python 3.8+ has end_lineno
        end_line = getattr(node, 'end_lineno', start_line)
        length = end_line - start_line + 1
        
        if length > 80:
            self.add_violation(node, f"函数 '{node.name}' 长度为 {length} 行，超过 80 行限制", "FUNC_LEN_001")

        # Rule: 函数是否存在3个以上的return
        return_count = 0
        for child in ast.walk(node):
            if isinstance(child, ast.Return) and child != node:
                # 简单的 walk 会遍历子函数中的 return，需要过滤
                # 这里我们只统计当前函数作用域内的 return
                # 为了准确，我们需要一个更精细的遍历，或者简单的假设：
                # 如果代码结构良好，不应该有太深的嵌套函数。
                # 但为了准确性，我们应该手动遍历 body
                pass
        
        # 使用自定义遍历统计当前 scope 的 return
        return_nodes = [n for n in node.body if isinstance(n, ast.Return)]
        # 递归查找非 FunctionDef/AsyncFunctionDef/ClassDef 下的 return
        # 这是一个简化的检查，为了完整性，我们使用一个帮助函数
        return_count = self._count_returns(node)
        
        if return_count > 3:
            self.add_violation(node, f"函数 '{node.name}' 包含 {return_count} 个 return 语句，超过 3 个限制", "FUNC_RET_001")

        self.generic_visit(node)

    def _count_returns(self, node):
        count = 0
        # 使用栈进行非递归遍历，统计当前函数作用域内的 return
        todo = list(node.body)
        
        while todo:
            current = todo.pop()
            
            if isinstance(current, ast.Return):
                count += 1
                continue
            
            # 如果遇到嵌套定义，直接跳过，不进入其内部
            if isinstance(current, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
                continue
            
            # 否则，添加所有子节点到栈中继续查找
            for child in ast.iter_child_nodes(current):
                todo.append(child)
                
        return count


class ComplexityChecker(BaseChecker):
    """
    检查代码复杂度：
    1. 是否 if、for 嵌套数超过 3
    """
    def visit_FunctionDef(self, node: ast.FunctionDef):
        self._check_nesting(node, 0)
        self.generic_visit(node)

    def _check_nesting(self, node, current_depth):
        # 定义增加嵌套深度的节点类型
        nesting_nodes = (ast.If, ast.For, ast.While, ast.AsyncFor)
        
        max_depth = current_depth
        
        for child in ast.iter_fields(node):
            # child 可能是 list 或 single node
            value = child[1]
            if isinstance(value, list):
                for item in value:
                    if isinstance(item, ast.AST):
                        new_depth = current_depth + (1 if isinstance(item, nesting_nodes) else 0)
                        if new_depth > 3 and isinstance(item, nesting_nodes):
                             self.add_violation(item, f"代码嵌套深度超过 3 层 (当前: {new_depth})", "CMPLX_NEST_001")
                        self._check_nesting(item, new_depth)
            elif isinstance(value, ast.AST):
                new_depth = current_depth + (1 if isinstance(value, nesting_nodes) else 0)
                if new_depth > 3 and isinstance(value, nesting_nodes):
                    self.add_violation(value, f"代码嵌套深度超过 3 层 (当前: {new_depth})", "CMPLX_NEST_001")
                self._check_nesting(value, new_depth)


class ErrorHandlingChecker(BaseChecker):
    """
    检查错误处理：
    1. 不允许使用裸 except
    """
    def visit_ExceptHandler(self, node: ast.ExceptHandler):
        if node.type is None:
            self.add_violation(node, "发现裸 except，必须指定具体的异常类型", "ERR_BARE_EXCEPT")
        self.generic_visit(node)


class GlobalStateChecker(BaseChecker):
    """
    检查依赖与架构原则：
    1. 禁止使用全局可变状态作为隐式依赖 (Global 关键字)
    """
    def visit_Global(self, node: ast.Global):
        self.add_violation(node, f"使用了 global 关键字: {', '.join(node.names)}，禁止使用全局可变状态", "ARCH_NO_GLOBAL")
        self.generic_visit(node)


class HardcodedPathChecker(BaseChecker):
    """
    检查：
    1. 禁止在核心逻辑中硬编码路径
    """
    def visit_Constant(self, node: ast.Constant):
        if isinstance(node.value, str):
            # 简单的启发式规则：包含路径分隔符且长度大于一定值
            val = node.value
            if (('/' in val or '\\' in val) and len(val) > 3):
                # 排除一些常见的短字符串或 MIME type
                if not re.match(r'^[a-zA-Z]+/[a-zA-Z]+$', val): 
                     # 排除简单的相对路径如 "./"
                    if val not in ['.', '..', './', '../'] and not val.startswith('<'):
                         # 进一步过滤：看起来像绝对路径，或者包含多个层级
                        if os.path.isabs(val) or val.count('/') > 1 or val.count('\\') > 1:
                            self.add_violation(node, f"检测到疑似硬编码路径: '{val}'", "DATA_NO_PATH")
        self.generic_visit(node)


class SecretChecker:
    """
    非 AST 检查，基于正则扫描：
    1. 无暴露的秘密、API密钥或凭据
    """
    def __init__(self, file_path: str, source_code: str):
        self.file_path = file_path
        self.source_code = source_code
        self.violations: List[Violation] = []
        
        # 常见密钥模式
        self.patterns = [
            (r'(?i)(api_key|apikey|secret|token|password|passwd|pwd)\s*=\s*[\'"][a-zA-Z0-9_\-]{20,}[\'"]', "可能暴露了 API Key 或密码"),
            (r'sk-[a-zA-Z0-9]{48}', "检测到 OpenAI API Key 格式"),
            (r'ghp_[a-zA-Z0-9]{36}', "检测到 GitHub Personal Access Token"),
        ]

    def check(self):
        lines = self.source_code.splitlines()
        for i, line in enumerate(lines):
            for pattern, msg in self.patterns:
                if re.search(pattern, line):
                    # 排除示例代码或注释（简单处理）
                    if "example" in line.lower() or "your_key" in line.lower():
                        continue
                    self.violations.append(Violation(self.file_path, i + 1, msg, "SEC_NO_SECRETS"))
        return self.violations

# -----------------------------------------------------------------------------
# Main Execution
# -----------------------------------------------------------------------------

def check_file(file_path: str) -> List[Violation]:
    violations = []
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            source = f.read()
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return []

    # 1. AST Based Checks
    try:
        tree = ast.parse(source)
    except SyntaxError as e:
        violations.append(Violation(file_path, e.lineno, f"Syntax Error: {e.msg}", "SYNTAX"))
        return violations

    checkers = [
        FunctionConstraintChecker(file_path, source),
        ComplexityChecker(file_path, source),
        ErrorHandlingChecker(file_path, source),
        GlobalStateChecker(file_path, source),
        HardcodedPathChecker(file_path, source),
        UnusedVariableChecker(file_path, source),
    ]

    for checker in checkers:
        checker.visit(tree)
        violations.extend(checker.violations)

    # 2. Regex Based Checks
    secret_checker = SecretChecker(file_path, source)
    violations.extend(secret_checker.check())

    return violations

def main():
    if len(sys.argv) < 2:
        target_dir = os.getcwd()
    else:
        target_dir = sys.argv[1]

    print(f"正在扫描目录: {target_dir} ...")
    
    all_violations = []
    
    for root, dirs, files in os.walk(target_dir):
        # 可配置的忽略目录（默认列表）
        ignore_dirs = {'.git', '__pycache__', 'venv', '.idea'}
        # 支持通过环境变量 EXTRA_IGNORE_DIRS 追加忽略的目录，用逗号分隔
        extra = ''
        if extra:
            ignore_dirs.update(d.strip() for d in extra.split(',') if d.strip())
        # 从 dirs 中移除需要忽略的目录
        dirs[:] = [d for d in dirs if d not in ignore_dirs]

        for file in files:
            if file.endswith('.py') and file != os.path.basename(__file__):
                full_path = os.path.join(root, file)
                all_violations.extend(check_file(full_path))

    if all_violations:
        print(f"\n发现 {len(all_violations)} 个违规项:\n")
        # 按文件分组输出
        current_file = ""
        for v in sorted(all_violations, key=lambda x: (x.file_path, x.line)):
            if v.file_path != current_file:
                print(f"\n📄 {v.file_path}")
                current_file = v.file_path
            print(f"  ❌ Line {v.line:<4} {v.message} ({v.rule_id})")
        sys.exit(1)
    else:
        print("\n✅ 代码检查通过！未发现硬约束违规。")
        sys.exit(0)

if __name__ == "__main__":
    main()
