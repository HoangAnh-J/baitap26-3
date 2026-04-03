let jwt = require('jsonwebtoken')
let userController = require("../controllers/users")

module.exports = {
    checkLogin: async function (req, res, next) {
        try {
            let token;

            if (req.cookies.TOKEN_LOGIN) {
                token = req.cookies.TOKEN_LOGIN;
            } else {
                token = req.headers.authorization;

                if (!token || !token.startsWith('Bearer')) {
                    return res.status(401).send("ban chua dang nhap"); // ✅ thêm return
                }

                token = token.split(" ")[1];
            }

            let result = jwt.verify(token, "secret");

            if (result.exp * 1000 > Date.now()) {
                let user = await userController.FindUserById(result.id);

                if (user) {
                    req.user = user;
                    return next(); // ✅ thêm return
                } else {
                    return res.status(401).send("ban chua dang nhap");
                }
            } else {
                return res.status(401).send("ban chua dang nhap");
            }

        } catch (error) {
            return res.status(401).send("ban chua dang nhap");
        }
    },

    checkRole: function (...requiredRole) {
        return function (req, res, next) {
            if (!req.user || !req.user.role) {
                return res.status(403).send("ban khong co quyen");
            }

            let currentRoleName = req.user.role.name || req.user.role;

            if (!currentRoleName) {
                return res.status(403).send("ban khong co quyen");
            }

            if (requiredRole.includes(currentRoleName)) {
                return next(); // ✅ thêm return
            } else {
                return res.status(403).send("ban khong co quyen");
            }
        }
    }
}